// ---------- registry ----------
// Each section file calls section(id, label, demos).
// A demo is { n: name, p: prompt, h: html, c: css (use & for the demo box), js(box, a) }
const SECTIONS = [];
function section(id, label, short, demos) { SECTIONS.push({ id, label, short, demos }); }

// ---------- small helpers used by demos ----------
const slug = s => s.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
const IMG = (seed, w = 600, h = 400) => `https://picsum.photos/seed/${seed}/${w}/${h}`;
const lerp = (a, b, t) => a + (b - a) * t;
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const esc = s => s.replace(/[&<>]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;' }[c]));

// tiny WebGL helper for the shader demos
const GL = {
  VS: 'attribute vec2 p;varying vec2 uv;void main(){uv=p*.5+.5;gl_Position=vec4(p,0,1);}',
  sh(gl, type, src) {
    const s = gl.createShader(type); gl.shaderSource(s, src); gl.compileShader(s);
    if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(s));
    return s;
  },
  prog(gl, vs, fs) {
    const p = gl.createProgram();
    gl.attachShader(p, GL.sh(gl, gl.VERTEX_SHADER, vs));
    gl.attachShader(p, GL.sh(gl, gl.FRAGMENT_SHADER, fs));
    gl.bindAttribLocation(p, 0, 'p'); gl.linkProgram(p);
    if (!gl.getProgramParameter(p, gl.LINK_STATUS)) throw new Error(gl.getProgramInfoLog(p));
    const u = {}, n = gl.getProgramParameter(p, gl.ACTIVE_UNIFORMS);
    for (let i = 0; i < n; i++) { const name = gl.getActiveUniform(p, i).name; u[name] = gl.getUniformLocation(p, name); }
    return { p, u };
  },
  quad(gl) {
    const b = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, b);
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), gl.STATIC_DRAW);
    gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);
  },
};

// ---------- per-demo API (everything registered here is cleaned up on replay / page change) ----------
const vis = new IntersectionObserver(es => es.forEach(e => (e.target._vis = e.isIntersecting)), { rootMargin: '150px' });

function makeApi(box, list) {
  let alive = true; list.push(() => (alive = false));
  const a = {
    alive: () => alive,
    $: s => box.querySelector(s),
    $$: s => [...box.querySelectorAll(s)],
    cleanup: f => list.push(f),
    on(t, ev, f, o) { t.addEventListener(ev, f, o); list.push(() => t.removeEventListener(ev, f, o)); },
    after(ms, f) { const id = setTimeout(() => alive && f(), ms); list.push(() => clearTimeout(id)); },
    every(ms, f) { const id = setInterval(f, ms); list.push(() => clearInterval(id)); },
    // runs f(seconds, dt) every frame, only while the demo is on screen
    raf(f) {
      let id, t0 = performance.now(), last = t0;
      const tick = now => {
        id = requestAnimationFrame(tick);
        const dt = Math.min((now - last) / 1000, 0.05); last = now;
        if (box._vis) f((now - t0) / 1000, dt);
      };
      id = requestAnimationFrame(tick); list.push(() => cancelAnimationFrame(id));
    },
    // full-size canvas that keeps itself sized (o.w / o.h in CSS px). Set o.onresize to react.
    canvas(kind = '2d', host = box) {
      const cv = document.createElement('canvas'); cv.className = 'fill'; host.appendChild(cv);
      const ctx = kind === '2d' ? cv.getContext('2d') : null;
      const o = { cv, ctx, w: 1, h: 1, dpr: 1, onresize: null };
      const fit = () => {
        o.dpr = Math.min(devicePixelRatio || 1, 2); o.w = host.clientWidth || 1; o.h = host.clientHeight || 1;
        cv.width = Math.round(o.w * o.dpr); cv.height = Math.round(o.h * o.dpr);
        if (ctx) ctx.setTransform(o.dpr, 0, 0, o.dpr, 0, 0);
        o.onresize && o.onresize();
      };
      fit(); const ro = new ResizeObserver(fit); ro.observe(host); list.push(() => ro.disconnect());
      return o;
    },
    // live mouse position relative to an element
    mouse(el = box) {
      const m = { x: -1e4, y: -1e4, in: false, down: false };
      const mv = e => { const r = el.getBoundingClientRect(); m.x = e.clientX - r.left; m.y = e.clientY - r.top; m.in = true; };
      a.on(el, 'pointermove', mv); a.on(el, 'pointerenter', mv);
      a.on(el, 'pointerleave', () => (m.in = false));
      a.on(el, 'pointerdown', () => (m.down = true)); a.on(window, 'pointerup', () => (m.down = false));
      return m;
    },
    io(root, f, opts = {}) {
      const o = new IntersectionObserver(es => es.forEach(e => f(e.target, e.isIntersecting, e)), { root, ...opts });
      list.push(() => o.disconnect()); return o;
    },
    // f(progress 0..1, scrollTop) on every scroll of el
    scroll(el, f) {
      const h = () => f(el.scrollTop / Math.max(1, el.scrollHeight - el.clientHeight), el.scrollTop);
      a.on(el, 'scroll', h, { passive: true }); h();
    },
    // run f once when the demo first scrolls into view
    onView(f) {
      const o = new IntersectionObserver(es => { if (es[0].isIntersecting) { o.disconnect(); f(); } }, { threshold: 0.4 });
      o.observe(box); list.push(() => o.disconnect());
    },
  };
  return a;
}

// ---------- rendering ----------
const styled = new Set();
function addCss(cls, css) {
  if (!css || styled.has(cls)) return;
  styled.add(cls);
  const s = document.createElement('style');
  s.textContent = css.replaceAll('&', '.' + cls);
  document.head.appendChild(s);
}

function autosize(ta) { ta.style.height = 'auto'; ta.style.height = ta.scrollHeight + 2 + 'px'; }

async function copyText(text) {
  try { await navigator.clipboard.writeText(text); return true; }
  catch {
    const t = document.createElement('textarea'); t.value = text; document.body.appendChild(t); t.select();
    const ok = document.execCommand('copy'); t.remove(); return ok;
  }
}

let pageCleanups = [];
function render() {
  pageCleanups.forEach(f => f()); pageCleanups = [];
  vis.disconnect();
  const idx = Math.max(0, SECTIONS.findIndex(s => s.id === location.hash.slice(1)));
  const sec = SECTIONS[idx];
  document.querySelectorAll('#nav a').forEach((l, i) => l.classList.toggle('on', i === idx));
  const first = SECTIONS.slice(0, idx).reduce((n, s) => n + s.demos.length, 0);
  const main = document.querySelector('main');
  main.innerHTML = `<h1>${sec.label}</h1>`;

  sec.demos.forEach((d, i) => {
    const cls = 'd-' + slug(d.n); addCss(cls, d.c);
    const row = document.createElement('article'); row.className = 'row';
    row.innerHTML = `<div class="info">
        <div class="num">${String(first + i + 1).padStart(2, '0')}</div>
        <h2></h2>
        <textarea spellcheck="false" aria-label="Prompt"></textarea>
        <div class="btns"><button class="btn copy">Copy prompt</button><button class="btn ghost replay">↻ Replay</button></div>
      </div>
      <div class="demo ${cls}"></div>`;
    row.querySelector('h2').textContent = d.n;
    const ta = row.querySelector('textarea'); ta.value = d.p.trim().replace(/\s*\n\s*/g, ' ');
    main.appendChild(row); autosize(ta);
    ta.addEventListener('input', () => autosize(ta));

    const copyBtn = row.querySelector('.copy');
    copyBtn.onclick = async () => {
      const ok = await copyText(ta.value);
      copyBtn.textContent = ok ? 'Copied ✓' : 'Copy failed'; copyBtn.classList.add('done');
      setTimeout(() => { copyBtn.textContent = 'Copy prompt'; copyBtn.classList.remove('done'); }, 1400);
    };

    const box = row.querySelector('.demo'); vis.observe(box);
    let list = [];
    const mount = () => {
      list.forEach(f => f()); list = [];
      box.innerHTML = d.h || '';
      try { const r = d.js && d.js(box, makeApi(box, list)); if (r && r.catch) r.catch(e => fail(box, d, e)); }
      catch (e) { fail(box, d, e); }
    };
    row.querySelector('.replay').onclick = mount;
    mount();
    pageCleanups.push(() => list.forEach(f => f()));
  });
  window.scrollTo(0, 0);
}

function fail(box, d, e) {
  console.error(d.n, e);
  box.insertAdjacentHTML('beforeend', `<div class="center lbl err">Demo failed to load: ${esc(String(e.message || e))}</div>`);
}

function start() {
  const nav = document.getElementById('nav');
  nav.innerHTML = SECTIONS.map(s => `<a href="#${s.id}">${s.short || s.label}<span>${s.demos.length}</span></a>`).join('');
  addEventListener('hashchange', render);
  render();
}
