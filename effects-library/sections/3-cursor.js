section('cursor', 'Cursor & Mouse Effects', 'Cursor', [
{
  n: 'Custom Cursor',
  p: `Replace the default cursor with a custom one: hide the system cursor (cursor: none) and move a 12px yellow (#fde047) dot with transform on pointermove.
      When hovering buttons or links, the dot grows into a 48px translucent circle with a thin outline. Hide it when the pointer leaves the page.`,
  h: `<div class="cur"></div><div class="center"><div class="chips"><button>Hover</button><button>these</button><button>buttons</button></div></div>`,
  c: `&{background:#0a0a0a} &,& *{cursor:none!important}
      & .cur{position:absolute;left:0;top:0;width:12px;height:12px;margin:-6px 0 0 -6px;border-radius:50%;background:#fde047;pointer-events:none;z-index:20;opacity:0;
        transition:width .2s,height .2s,margin .2s,background .2s,opacity .2s}
      & .cur.big{width:48px;height:48px;margin:-24px 0 0 -24px;background:rgba(253,224,71,.2);border:1px solid #fde047}
      & .chips{display:flex;gap:12px}
      & .chips button{padding:12px 20px;border-radius:999px;border:1px solid #3f3f46;background:#18181b;color:#e4e4e7;font:500 15px var(--f)}`,
  js(b, a) {
    const cur = a.$('.cur');
    a.on(b, 'pointermove', e => {
      const r = b.getBoundingClientRect();
      cur.style.transform = `translate(${e.clientX - r.left}px,${e.clientY - r.top}px)`; cur.style.opacity = 1;
      cur.classList.toggle('big', !!e.target.closest('button,a'));
    });
    a.on(b, 'pointerleave', () => (cur.style.opacity = 0));
  },
},
{
  n: 'Cursor Follower',
  p: `Make a two-part cursor: a small 8px white dot that sticks exactly to the pointer, and a 40px outlined ring that follows it with lag (lerp 0.15 per frame
      in requestAnimationFrame). The ring shrinks slightly while the mouse is pressed. Hide the system cursor.`,
  h: `<div class="center"><span class="t">Move around</span></div><div class="ring"></div><div class="dot"></div>`,
  c: `&{cursor:none;background:radial-gradient(circle at 50% 120%,#1e293b,#020617)}
      & .t{font:700 30px var(--f);color:#334155;letter-spacing:-.02em}
      & .dot,& .ring{position:absolute;left:0;top:0;border-radius:50%;pointer-events:none;opacity:0;transition:opacity .2s}
      & .dot{width:8px;height:8px;margin:-4px;background:#fff}
      & .ring{width:40px;height:40px;margin:-20px;border:1.5px solid rgba(255,255,255,.75)}`,
  js(b, a) {
    const dot = a.$('.dot'), ring = a.$('.ring'), m = a.mouse(); let rx = 0, ry = 0, s = 1;
    a.raf(() => {
      rx = lerp(rx, m.x, .15); ry = lerp(ry, m.y, .15); s = lerp(s, m.down ? .7 : 1, .2);
      dot.style.opacity = ring.style.opacity = m.in ? 1 : 0;
      dot.style.transform = `translate(${m.x}px,${m.y}px)`;
      ring.style.transform = `translate(${rx}px,${ry}px) scale(${s})`;
    });
  },
},
{
  n: 'Cursor Trail',
  p: `Draw a glowing rainbow trail behind the cursor on a full-size canvas: store recent pointer positions, each with a life value that fades each frame,
      and draw line segments between them with round caps, width shrinking with life and hue shifting over time (hsla). Clear the canvas every frame.`,
  h: `<div class="hint">draw with your cursor</div>`,
  c: `&{background:#08080c}`,
  js(b, a) {
    const o = a.canvas(), c = o.ctx, m = a.mouse(), pts = [];
    a.raf(t => {
      if (m.in) pts.push({ x: m.x, y: m.y, life: 1 });
      for (const p of pts) p.life -= .025;
      while (pts.length && pts[0].life <= 0) pts.shift();
      c.clearRect(0, 0, o.w, o.h); c.lineCap = 'round'; c.shadowBlur = 12;
      for (let i = 1; i < pts.length; i++) {
        const p = pts[i], q = pts[i - 1], col = `hsla(${(t * 90 + i * 4) % 360},95%,65%,${p.life})`;
        c.strokeStyle = c.shadowColor = col; c.lineWidth = p.life * 14;
        c.beginPath(); c.moveTo(q.x, q.y); c.lineTo(p.x, p.y); c.stroke();
      }
    });
  },
},
{
  n: 'Cursor Spotlight',
  p: `Create a flashlight effect: the content (an image with text) is covered by a near-black overlay that has a transparent circle where the cursor is,
      made with radial-gradient(circle 160px at var(--x) var(--y), transparent 30%, rgba(0,0,0,.95)). Smoothly lerp --x/--y toward the mouse every frame.`,
  h: `<div class="content"><h4>Hidden in the dark</h4><p>Move your light around to discover what is here.</p></div><div class="shade"></div>`,
  c: `& .content{position:absolute;inset:0;display:flex;flex-direction:column;align-items:center;justify-content:center;background:url(${IMG('spot', 900, 500)}) center/cover;color:#fff;text-align:center}
      & h4{font:800 34px var(--f);margin:0;letter-spacing:-.02em;text-shadow:0 2px 20px rgba(0,0,0,.5)} & p{margin:6px 0 0;font:15px var(--f)}
      & .shade{position:absolute;inset:0;background:radial-gradient(circle 160px at var(--x,50%) var(--y,50%),transparent 30%,rgba(0,0,0,.95));pointer-events:none}`,
  js(b, a) {
    const m = a.mouse(); let x = b.clientWidth / 2, y = b.clientHeight / 2;
    a.raf(t => {
      const tx = m.in ? m.x : b.clientWidth / 2 + Math.cos(t * .8) * 120, ty = m.in ? m.y : b.clientHeight / 2 + Math.sin(t * 1.3) * 60;
      x = lerp(x, tx, .12); y = lerp(y, ty, .12);
      b.style.setProperty('--x', x + 'px'); b.style.setProperty('--y', y + 'px');
    });
  },
},
{
  n: 'Magnetic Cursor',
  p: `Make a "sticky" cursor ring: normally a 28px circle following the mouse; when hovering a nav item it morphs to wrap that item (its width, height and a 12px radius)
      while the item itself is pulled slightly toward the pointer. Animate size, position and radius with lerp in requestAnimationFrame. mix-blend-mode difference on the ring.`,
  h: `<div class="ring"></div><div class="center"><div class="navs"><button class="mag">Home</button><button class="mag">Work</button><button class="mag">About</button><button class="mag" aria-label="Menu">☰</button></div></div>`,
  c: `&{background:#0a0a0a} &,& *{cursor:none!important}
      & .ring{position:absolute;left:0;top:0;border:1.5px solid #fff;pointer-events:none;z-index:5;mix-blend-mode:difference}
      & .navs{display:flex;gap:6px}
      & .mag{padding:12px 18px;border:0;background:none;color:#e4e4e7;font:500 16px var(--f);border-radius:10px;transition:transform .25s cubic-bezier(.2,.8,.2,1)}`,
  js(b, a) {
    const ring = a.$('.ring'), m = a.mouse(); let hov = null; const s = { x: 0, y: 0, w: 28, h: 28, r: 14 };
    a.$$('.mag').forEach(el => {
      a.on(el, 'pointerenter', () => (hov = el));
      a.on(el, 'pointerleave', () => { hov = null; el.style.transform = ''; });
      a.on(el, 'pointermove', e => { const r = el.getBoundingClientRect(); el.style.transform = `translate(${(e.clientX - r.left - r.width / 2) * .25}px,${(e.clientY - r.top - r.height / 2) * .3}px)`; });
    });
    a.raf(() => {
      let tx = m.x, ty = m.y, tw = 28, th = 28, tr = 14;
      if (hov) { const B = b.getBoundingClientRect(), r = hov.getBoundingClientRect(); tw = r.width + 10; th = r.height + 10; tr = 12; tx = r.left - B.left + r.width / 2; ty = r.top - B.top + r.height / 2; }
      for (const [k, v] of [['x', tx], ['y', ty], ['w', tw], ['h', th], ['r', tr]]) s[k] = lerp(s[k], v, .2);
      ring.style.cssText = `width:${s.w}px;height:${s.h}px;border-radius:${s.r}px;transform:translate(${s.x - s.w / 2}px,${s.y - s.h / 2}px);opacity:${m.in ? 1 : 0}`;
    });
  },
},
{
  n: 'Cursor Text Reveal',
  p: `Layer two copies of a big headline: the bottom one in dark grey, the top one on a yellow (#facc15) background with different words. Clip the top layer with
      clip-path: circle(var(--r) at var(--x) var(--y)) so a 90px circle following the cursor reveals the hidden text. Animate the radius in from 0 on enter.`,
  h: `<div class="t base">Hover to read my secret.</div><div class="t top">You found the hidden line.</div>`,
  c: `&{background:#0a0a0a;cursor:none}
      & .t{position:absolute;inset:0;display:grid;place-items:center;padding:0 30px;text-align:center;font:800 40px/1.1 var(--f);letter-spacing:-.03em}
      & .base{color:#3f3f46}
      & .top{background:#facc15;color:#0a0a0a;clip-path:circle(var(--r,0px) at var(--x,50%) var(--y,50%));pointer-events:none}`,
  js(b, a) {
    const m = a.mouse(); let r = 0, x = 0, y = 0;
    a.raf(() => {
      r = lerp(r, m.in ? 90 : 0, .12); x = lerp(x, m.x, .25); y = lerp(y, m.y, .25);
      b.style.setProperty('--r', r + 'px'); b.style.setProperty('--x', x + 'px'); b.style.setProperty('--y', y + 'px');
    });
  },
},
{
  n: 'Cursor Blend Mode',
  p: `Make a big white circle cursor (90px) with mix-blend-mode: difference so it inverts whatever is under it. Background split half white / half black with a
      headline that also uses difference so it is readable on both halves. Follow the mouse with a little lerp, scale up on press.`,
  h: `<div class="split"><span>DIFFERENCE</span></div><div class="blob"></div>`,
  c: `&{cursor:none}
      & .split{position:absolute;inset:0;display:grid;place-items:center;background:linear-gradient(90deg,#f5f5f4 50%,#0a0a0a 50%)}
      & span{font:900 54px var(--f);letter-spacing:-.03em;color:#fff;mix-blend-mode:difference}
      & .blob{position:absolute;left:0;top:0;width:90px;height:90px;margin:-45px;border-radius:50%;background:#fff;mix-blend-mode:difference;pointer-events:none;opacity:0;transition:opacity .2s}`,
  js(b, a) {
    const bl = a.$('.blob'), m = a.mouse(); let x = 0, y = 0, s = 1;
    a.raf(() => {
      x = lerp(x, m.x, .2); y = lerp(y, m.y, .2); s = lerp(s, m.down ? 1.6 : 1, .15);
      bl.style.opacity = m.in ? 1 : 0; bl.style.transform = `translate(${x}px,${y}px) scale(${s})`;
    });
  },
},
{
  n: 'Image Distortion on Hover',
  p: `Distort an image as the mouse moves over it using an SVG filter: feTurbulence (fractalNoise) feeding feDisplacementMap applied with CSS filter: url(#id).
      Set the displacement scale from the mouse speed (fast = stronger, max ~80) and ease it back to 0 when the mouse stops; slowly animate the turbulence frequency too.`,
  h: `<svg width="0" height="0" style="position:absolute"><filter id="dist38"><feTurbulence type="fractalNoise" baseFrequency="0.012 0.02" numOctaves="2" seed="3" result="n"/>
      <feDisplacementMap in="SourceGraphic" in2="n" scale="0" xChannelSelector="R" yChannelSelector="G"/></filter></svg>
      <div class="center"><img src="${IMG('distort', 700, 450)}" alt="" draggable="false"></div><div class="hint">move fast over the image</div>`,
  c: `&{background:#0c0c0f}
      & img{width:72%;height:82%;object-fit:cover;border-radius:16px;filter:url(#dist38);transition:transform .4s cubic-bezier(.2,.8,.2,1)}
      & img:hover{transform:scale(1.03)}`,
  js(b, a) {
    const img = a.$('img'), dm = a.$('feDisplacementMap'), tb = a.$('feTurbulence');
    let lx = 0, ly = 0, target = 0, s = 0;
    a.on(img, 'pointermove', e => { target = Math.min(80, Math.hypot(e.clientX - lx, e.clientY - ly) * 2.5); lx = e.clientX; ly = e.clientY; });
    a.raf(t => {
      target *= .9; s = lerp(s, target, .15);
      dm.setAttribute('scale', s.toFixed(1));
      tb.setAttribute('baseFrequency', `${(.012 + Math.sin(t) * .003).toFixed(4)} ${(.02 + Math.cos(t * .7) * .004).toFixed(4)}`);
    });
  },
},
{
  n: 'Hover Image Preview',
  p: `Create a project list where hovering a row shows a floating image preview that follows the cursor with lag (lerp) and tilts slightly based on horizontal speed.
      The preview pops in with a springy scale, cross-fades between images per row, and is pointer-events: none. Rows brighten and indent slightly on hover.`,
  h: `<ul class="pl">${['Northern Lights', 'Desert Bloom', 'City at Night', 'Ocean Drift'].map((t, i) => `<li data-i="${i}">${t}<em>202${3 + i}</em></li>`).join('')}</ul>
      <div class="pv"><div class="pvi">${[0, 1, 2, 3].map(i => `<img src="${IMG('prev' + i, 360, 240)}" alt="">`).join('')}</div></div>`,
  c: `&{background:#0a0a0a}
      & .pl{list-style:none;margin:0;padding:24px 30px;height:100%;display:flex;flex-direction:column;justify-content:center}
      & li{display:flex;justify-content:space-between;align-items:baseline;padding:13px 0;border-bottom:1px solid #27272a;font:600 22px var(--f);color:#71717a;transition:color .25s,padding .25s;cursor:pointer}
      & li:hover{color:#fff;padding-left:10px}
      & em{font:400 13px var(--f);color:#52525b;font-style:normal}
      & .pv{position:absolute;left:0;top:0;width:180px;height:120px;margin:-60px 0 0 -90px;pointer-events:none;z-index:5}
      & .pvi{position:relative;width:100%;height:100%;border-radius:12px;overflow:hidden;background:#27272a;transform:scale(.4);opacity:0;transition:transform .35s cubic-bezier(.34,1.56,.64,1),opacity .25s;box-shadow:0 20px 40px rgba(0,0,0,.5)}
      & .pv.on .pvi{transform:scale(1);opacity:1}
      & .pvi img{position:absolute;inset:0;width:100%;height:100%;object-fit:cover;opacity:0;transition:opacity .25s}
      & .pvi img.on{opacity:1}`,
  js(b, a) {
    const pv = a.$('.pv'), imgs = a.$$('.pvi img'), m = a.mouse(); let x = 0, y = 0, rot = 0;
    a.$$('li').forEach(li => {
      a.on(li, 'pointerenter', () => { pv.classList.add('on'); imgs.forEach((im, i) => im.classList.toggle('on', i == li.dataset.i)); });
      a.on(li, 'pointerleave', () => pv.classList.remove('on'));
    });
    a.raf(() => {
      const nx = lerp(x, m.x, .12); rot = lerp(rot, clamp((nx - x) * .8, -12, 12), .2); x = nx; y = lerp(y, m.y, .12);
      pv.style.transform = `translate(${x}px,${y}px) rotate(${rot}deg)`;
    });
  },
},
{
  n: 'Custom Drag Interaction',
  p: `Build a draggable horizontal gallery: drag the track with pointer events (setPointerCapture), keep the last movement as velocity and let it glide with inertia
      (velocity *= .94 each frame), rubber-band back when dragged past the ends. Replace the cursor with a white "DRAG" circle that shrinks while dragging; cards scale to .95 during drag.`,
  h: `<div class="track">${[1, 2, 3, 4, 5, 6, 7].map(i => `<div class="card" style="background-image:url(${IMG('drag' + i, 340, 440)})"></div>`).join('')}</div><div class="dc">Drag</div>`,
  c: `&{cursor:none;background:#0c0c0e;touch-action:pan-y}
      & .track{position:absolute;top:calc(50% - 110px);left:0;display:flex;gap:16px;padding:0 30px;width:max-content;will-change:transform}
      & .card{flex:none;width:170px;height:220px;border-radius:16px;background-size:cover;background-position:center;transition:transform .3s cubic-bezier(.2,.8,.2,1)}
      &.dragging .card{transform:scale(.95)}
      & .dc{position:absolute;left:0;top:0;width:76px;height:76px;margin:-38px;border-radius:50%;background:#fff;color:#000;font:700 12px var(--f);text-transform:uppercase;letter-spacing:.06em;
        display:grid;place-items:center;pointer-events:none;transition:width .25s,height .25s,margin .25s,opacity .2s;opacity:0;z-index:5}
      &.dragging .dc{width:56px;height:56px;margin:-28px}`,
  js(b, a) {
    const tr = a.$('.track'), dc = a.$('.dc'); let x = 0, v = 0, drag = false, lx = 0;
    a.on(b, 'pointerdown', e => { drag = true; lx = e.clientX; v = 0; b.classList.add('dragging'); b.setPointerCapture(e.pointerId); });
    a.on(b, 'pointermove', e => {
      const r = b.getBoundingClientRect(); dc.style.transform = `translate(${e.clientX - r.left}px,${e.clientY - r.top}px)`; dc.style.opacity = 1;
      if (drag) { const dx = e.clientX - lx; lx = e.clientX; x += dx; v = dx; }
    });
    const up = () => { drag = false; b.classList.remove('dragging'); };
    a.on(b, 'pointerup', up); a.on(b, 'pointercancel', up);
    a.on(b, 'pointerleave', () => (dc.style.opacity = 0));
    a.raf(() => {
      const mx = Math.min(0, b.clientWidth - tr.offsetWidth);
      if (!drag) { x += v; v *= .94; if (x > 0) { x = lerp(x, 0, .15); v *= .5; } else if (x < mx) { x = lerp(x, mx, .15); v *= .5; } }
      tr.style.transform = `translateX(${x}px)`;
    });
  },
},
]);
