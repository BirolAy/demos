// shared setup for the Three.js demos: renderer that fills the box and cleans itself up
async function threeSetup(b, a) {
  const T = await import('three');
  if (!a.alive()) return null;
  a.$('.load')?.remove();
  const r = new T.WebGLRenderer({ antialias: true, alpha: true });
  r.setPixelRatio(Math.min(devicePixelRatio, 2)); r.domElement.className = 'fill'; b.appendChild(r.domElement);
  const cam = new T.PerspectiveCamera(45, 1, .1, 100);
  const fit = () => { const w = b.clientWidth, h = b.clientHeight; r.setSize(w, h, false); cam.aspect = w / h; cam.updateProjectionMatrix(); };
  fit(); const ro = new ResizeObserver(fit); ro.observe(b);
  a.cleanup(() => { ro.disconnect(); r.dispose(); r.forceContextLoss(); });
  return { T, r, cam, scene: new T.Scene() };
}

// fullscreen-quad WebGL1 setup for fragment-shader demos
function shaderSetup(a, frag) {
  const o = a.canvas('webgl'), gl = o.cv.getContext('webgl', { antialias: false });
  if (!gl) throw new Error('WebGL not available');
  a.cleanup(() => gl.getExtension('WEBGL_lose_context')?.loseContext());
  GL.quad(gl); const pr = GL.prog(gl, GL.VS, frag); gl.useProgram(pr.p);
  return { o, gl, u: pr.u, draw() { gl.viewport(0, 0, o.cv.width, o.cv.height); gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4); } };
}

section('advanced', 'Advanced Interactive Effects', 'Advanced', [
{
  n: 'Three.js Scene',
  p: `Create a Three.js scene: a metallic torus knot (MeshStandardMaterial, metalness .6, roughness .25, color #8b5cf6) slowly rotating, lit by a pink and a cyan
      point light plus soft ambient light, inside a field of 600 tiny star points. The camera eases toward the mouse position for a parallax feel. Transparent renderer, handle resize.`,
  h: `<div class="center lbl load">Loading Three.js…</div>`,
  c: `&{background:radial-gradient(circle at 50% 40%,#1e1b4b,#050507 70%)}`,
  async js(b, a) {
    const s = await threeSetup(b, a); if (!s) return;
    const { T, r, cam, scene } = s; cam.position.set(0, 0, 6);
    const knot = new T.Mesh(new T.TorusKnotGeometry(1, .34, 220, 32), new T.MeshStandardMaterial({ color: 0x8b5cf6, metalness: .6, roughness: .25 }));
    scene.add(knot, new T.AmbientLight(0xffffff, .5));
    const l1 = new T.PointLight(0xf472b6, 40, 20); l1.position.set(3, 2, 3);
    const l2 = new T.PointLight(0x22d3ee, 40, 20); l2.position.set(-3, -2, 2); scene.add(l1, l2);
    const pos = new Float32Array(1800).map(() => (Math.random() - .5) * 20), pg = new T.BufferGeometry();
    pg.setAttribute('position', new T.BufferAttribute(pos, 3));
    const pts = new T.Points(pg, new T.PointsMaterial({ color: 0xffffff, size: .03, transparent: true, opacity: .7 })); scene.add(pts);
    const m = a.mouse();
    a.raf(t => {
      knot.rotation.x = t * .3; knot.rotation.y = t * .45; pts.rotation.y = t * .03;
      const tx = m.in ? (m.x / b.clientWidth - .5) * 3 : 0, ty = m.in ? (m.y / b.clientHeight - .5) * 3 : 0;
      cam.position.x = lerp(cam.position.x, tx, .05); cam.position.y = lerp(cam.position.y, -ty, .05); cam.lookAt(0, 0, 0);
      r.render(scene, cam);
    });
  },
},
{
  n: 'Shader Effect',
  p: `Write a fullscreen WebGL fragment shader with domain-warped fractal noise (fbm of fbm, Inigo Quilez style) that flows over time and reacts to the mouse
      position as an offset. Map the result to a palette of deep purple, pink, cyan and warm yellow. Draw it on a single fullscreen quad (two triangles).`,
  c: `&{background:#120a24}`,
  js(b, a) {
    const s = shaderSetup(a, `precision highp float;varying vec2 uv;uniform vec2 R;uniform float T;uniform vec2 M;
      float h(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}
      float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y);}
      float fbm(vec2 p){float v=0.,a=.5;for(int i=0;i<5;i++){v+=a*n(p);p*=2.;a*=.5;}return v;}
      void main(){vec2 p=(gl_FragCoord.xy-.5*R)/R.y*3.;vec2 m=(M-.5)*2.;
        vec2 q=vec2(fbm(p+T*.1),fbm(p+vec2(5.2,1.3)-T*.08));
        vec2 r=vec2(fbm(p+4.*q+vec2(1.7,9.2)+m),fbm(p+4.*q+vec2(8.3,2.8)+T*.12));
        float f=fbm(p+4.*r);
        vec3 c=mix(vec3(.1,.05,.25),vec3(.95,.3,.6),clamp(f*f*2.,0.,1.));
        c=mix(c,vec3(.1,.7,.9),clamp(length(q)*.6,0.,1.));
        c=mix(c,vec3(1.,.85,.5),clamp(r.x*r.x*.8,0.,1.));
        gl_FragColor=vec4(c*(f*f*f+.6*f*f+.5*f)*1.5,1.);}`);
    const m = a.mouse(); let mx = .5, my = .5;
    a.raf(t => {
      mx = lerp(mx, m.in ? m.x / s.o.w : .5, .05); my = lerp(my, m.in ? 1 - m.y / s.o.h : .5, .05);
      s.gl.uniform2f(s.u.R, s.o.cv.width, s.o.cv.height); s.gl.uniform1f(s.u.T, t); s.gl.uniform2f(s.u.M, mx, my); s.draw();
    });
  },
},
{
  n: 'Liquid Distortion',
  p: `Make an image look liquid with a WebGL fragment shader: offset the texture coordinates with slow sine waves, add a ripple ring around the mouse
      (sin(distance*40 − time*6) × exp(−distance*7)) and split the RGB channels slightly (chromatic aberration). Stronger while hovering. Use the image as a texture.`,
  h: `<div class="hint">hover and move</div>`,
  c: `&{background:#0f172a}`,
  js(b, a) {
    const s = shaderSetup(a, `precision highp float;varying vec2 uv;uniform sampler2D tex;uniform float T,S;uniform vec2 M;
      void main(){vec2 u=uv;float d=distance(u,M);
        vec2 w=vec2(sin(u.y*12.+T*1.6),cos(u.x*10.+T*1.3))*.006*(.4+S);
        float rip=sin(d*40.-T*6.)*exp(-d*7.)*.03*S;
        u+=w+normalize(u-M+1e-4)*rip;
        float k=.004*S;
        gl_FragColor=vec4(texture2D(tex,u+vec2(k,0)).r,texture2D(tex,u).g,texture2D(tex,u-vec2(k,0)).b,1.);}`);
    // texture: a generated poster (no external image needed, so WebGL never hits CORS)
    const cv = document.createElement('canvas'), W = cv.width = 1024, H = cv.height = 460, x = cv.getContext('2d');
    const g = x.createLinearGradient(0, 0, W, H); g.addColorStop(0, '#0f172a'); g.addColorStop(.5, '#4c1d95'); g.addColorStop(1, '#be185d');
    x.fillStyle = g; x.fillRect(0, 0, W, H);
    [['#22d3ee', 180, 120, 110], ['#facc15', 820, 330, 90], ['#f472b6', 640, 90, 60]].forEach(([c, cx, cy, r]) => { x.fillStyle = c; x.globalAlpha = .85; x.beginPath(); x.arc(cx, cy, r, 0, 7); x.fill(); });
    x.globalAlpha = .12; x.strokeStyle = '#fff'; for (let i = 0; i < W; i += 32) { x.beginPath(); x.moveTo(i, 0); x.lineTo(i, H); x.stroke(); }
    x.globalAlpha = 1; x.fillStyle = '#fff'; x.font = '900 190px Inter, sans-serif'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText('LIQUID', W / 2, H / 2 + 10);
    const gl = s.gl, tex = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, tex); gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, true);
    for (const [k, v] of [[gl.TEXTURE_MIN_FILTER, gl.LINEAR], [gl.TEXTURE_MAG_FILTER, gl.LINEAR], [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE]]) gl.texParameteri(gl.TEXTURE_2D, k, v);
    const upload = () => gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, cv);
    upload();
    const m = a.mouse(); let mx = .5, my = .5, S = .3;
    a.raf(t => {
      mx = lerp(mx, m.in ? m.x / s.o.w : .5, .1); my = lerp(my, m.in ? 1 - m.y / s.o.h : .5, .1); S = lerp(S, m.in ? 1 : .3, .05);
      gl.uniform1f(s.u.T, t); gl.uniform1f(s.u.S, S); gl.uniform2f(s.u.M, mx, my); gl.uniform1i(s.u.tex, 0); s.draw();
    });
  },
},
{
  n: '3D Model Viewer',
  p: `Build an interactive 3D model viewer with Three.js and OrbitControls: a low-poly floating island (flat-shaded cylinder base, cone trees, a little house)
      with hemisphere + directional light. Auto-rotate slowly, drag to orbit with damping, zoom and pan disabled. Swap in a real model later with GLTFLoader.`,
  h: `<div class="center lbl load">Loading Three.js…</div><div class="hint">drag to rotate</div>`,
  c: `&{background:linear-gradient(#bae6fd,#e0f2fe)}`,
  async js(b, a) {
    const s = await threeSetup(b, a); if (!s) return;
    const { OrbitControls } = await import('three/addons/controls/OrbitControls.js'); if (!a.alive()) return;
    const { T, r, cam, scene } = s; cam.position.set(5, 3.2, 5);
    const M = c => new T.MeshStandardMaterial({ color: c, flatShading: true, roughness: .9 });
    const island = new T.Group(); scene.add(island);
    const top = new T.Mesh(new T.CylinderGeometry(2, 1.7, .4, 9), M(0x4ade80)); island.add(top);
    const rock = new T.Mesh(new T.ConeGeometry(1.7, 2, 9), M(0x92400e)); rock.rotation.x = Math.PI; rock.position.y = -1.2; island.add(rock);
    [[-.9, .4], [.6, -.9], [1.1, .5], [-.3, -1.2], [-1.3, -.4]].forEach(([x, z], i) => {
      const tr = new T.Group(); tr.position.set(x, .2, z);
      const trunk = new T.Mesh(new T.CylinderGeometry(.07, .09, .4, 5), M(0x78350f)); trunk.position.y = .2;
      const leaf = new T.Mesh(new T.ConeGeometry(.35, .9, 6), M(i % 2 ? 0x15803d : 0x16a34a)); leaf.position.y = .8;
      tr.add(trunk, leaf); island.add(tr);
    });
    const house = new T.Group(); house.position.set(.1, .2, .2);
    const body = new T.Mesh(new T.BoxGeometry(.7, .5, .6), M(0xfef3c7)); body.position.y = .25;
    const roof = new T.Mesh(new T.ConeGeometry(.6, .45, 4), M(0xdc2626)); roof.position.y = .72; roof.rotation.y = Math.PI / 4;
    house.add(body, roof); island.add(house);
    scene.add(new T.HemisphereLight(0xffffff, 0x64748b, 1.6));
    const sun = new T.DirectionalLight(0xffffff, 2); sun.position.set(4, 6, 3); scene.add(sun);
    const ctl = new OrbitControls(cam, r.domElement);
    Object.assign(ctl, { enableDamping: true, autoRotate: true, autoRotateSpeed: 1.2, enableZoom: false, enablePan: false });
    a.cleanup(() => ctl.dispose());
    a.raf(t => { island.position.y = Math.sin(t * 1.2) * .12; ctl.update(); r.render(scene, cam); });
  },
},
{
  n: 'Fluid Simulation',
  p: `Write a real-time 2D fluid simulation in WebGL2 (Jos Stam "stable fluids", like Pavel Dobryakov's demo): half-float ping-pong framebuffers for velocity, dye
      and pressure; each frame advect velocity, compute divergence, run ~20 Jacobi pressure iterations, subtract the pressure gradient, then advect the dye.
      Mouse movement adds colored splats with force; add random splats when idle.`,
  h: `<div class="hint">move the mouse through it</div>`,
  c: `&{background:#000}`,
  js(b, a) {
    const o = a.canvas('webgl'), gl = o.cv.getContext('webgl2', { alpha: false, antialias: false, depth: false });
    if (!gl || !gl.getExtension('EXT_color_buffer_float')) { b.insertAdjacentHTML('beforeend', '<div class="center lbl">This browser does not support WebGL2 float textures.</div>'); return; }
    a.cleanup(() => gl.getExtension('WEBGL_lose_context')?.loseContext());
    GL.quad(gl);
    const P = src => GL.prog(gl, GL.VS, 'precision highp float;varying vec2 uv;' + src);
    const advect = P('uniform sampler2D V,S;uniform vec2 tx;uniform float dt,diss;void main(){vec2 c=uv-dt*texture2D(V,uv).xy*tx;gl_FragColor=diss*texture2D(S,c);}');
    const splat = P('uniform sampler2D S;uniform vec3 col;uniform vec2 pt;uniform float rad,asp;void main(){vec2 p=uv-pt;p.x*=asp;gl_FragColor=vec4(texture2D(S,uv).xyz+exp(-dot(p,p)/rad)*col,1.);}');
    const divg = P('uniform sampler2D V;uniform vec2 tx;void main(){float L=texture2D(V,uv-vec2(tx.x,0)).x,R=texture2D(V,uv+vec2(tx.x,0)).x,B=texture2D(V,uv-vec2(0,tx.y)).y,T=texture2D(V,uv+vec2(0,tx.y)).y;gl_FragColor=vec4(.5*(R-L+T-B),0,0,1);}');
    const pres = P('uniform sampler2D Pr,D;uniform vec2 tx;void main(){float L=texture2D(Pr,uv-vec2(tx.x,0)).x,R=texture2D(Pr,uv+vec2(tx.x,0)).x,B=texture2D(Pr,uv-vec2(0,tx.y)).x,T=texture2D(Pr,uv+vec2(0,tx.y)).x;gl_FragColor=vec4((L+R+B+T-texture2D(D,uv).x)*.25,0,0,1);}');
    const grad = P('uniform sampler2D Pr,V;uniform vec2 tx;void main(){float L=texture2D(Pr,uv-vec2(tx.x,0)).x,R=texture2D(Pr,uv+vec2(tx.x,0)).x,B=texture2D(Pr,uv-vec2(0,tx.y)).x,T=texture2D(Pr,uv+vec2(0,tx.y)).x;gl_FragColor=vec4(texture2D(V,uv).xy-.5*vec2(R-L,T-B),0,1);}');
    const show = P('uniform sampler2D S;void main(){vec3 c=texture2D(S,uv).rgb;gl_FragColor=vec4(pow(c,vec3(.85)),1.);}');

    const fbo = (w, h) => {
      const t = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, t);
      for (const [k, v] of [[gl.TEXTURE_MIN_FILTER, gl.LINEAR], [gl.TEXTURE_MAG_FILTER, gl.LINEAR], [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE]]) gl.texParameteri(gl.TEXTURE_2D, k, v);
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA16F, w, h, 0, gl.RGBA, gl.HALF_FLOAT, null);
      const f = gl.createFramebuffer(); gl.bindFramebuffer(gl.FRAMEBUFFER, f); gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, t, 0);
      gl.viewport(0, 0, w, h); gl.clearColor(0, 0, 0, 1); gl.clear(gl.COLOR_BUFFER_BIT);
      return { t, f, w, h };
    };
    const dbl = (w, h) => { let A = fbo(w, h), B = fbo(w, h); return { get r() { return A; }, get w() { return B; }, swap() { [A, B] = [B, A]; } }; };
    const asp = o.w / o.h, SH = 128, SW = Math.round(SH * asp), DH = 512, DW = Math.round(DH * asp);
    const vel = dbl(SW, SH), dye = dbl(DW, DH), prs = dbl(SW, SH), dv = fbo(SW, SH), tx = [1 / SW, 1 / SH];

    const run = (pr, target, uni) => {
      gl.useProgram(pr.p); let unit = 0;
      for (const k in uni) {
        const v = uni[k], loc = pr.u[k]; if (loc == null) continue;
        if (v && v.t) { gl.activeTexture(gl.TEXTURE0 + unit); gl.bindTexture(gl.TEXTURE_2D, v.t); gl.uniform1i(loc, unit++); }
        else if (typeof v === 'number') gl.uniform1f(loc, v);
        else if (v.length === 2) gl.uniform2fv(loc, v); else gl.uniform3fv(loc, v);
      }
      if (target) { gl.bindFramebuffer(gl.FRAMEBUFFER, target.f); gl.viewport(0, 0, target.w, target.h); }
      else { gl.bindFramebuffer(gl.FRAMEBUFFER, null); gl.viewport(0, 0, o.cv.width, o.cv.height); }
      gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
    };
    const color = h => { const f = n => { const k = (n + h * 12) % 12; return .5 - .5 * Math.max(-1, Math.min(k - 3, 9 - k, 1)); }; return [f(0) * .7, f(8) * .7, f(4) * .7]; };
    const doSplat = (x, y, dx, dy, col) => {
      run(splat, vel.w, { S: vel.r, col: [dx, dy, 0], pt: [x, y], rad: .0025, asp }); vel.swap();
      run(splat, dye.w, { S: dye.r, col, pt: [x, y], rad: .003, asp }); dye.swap();
    };
    const m = a.mouse(); let lx = null, ly = null;
    for (let i = 0; i < 10; i++) doSplat(Math.random(), Math.random(), (Math.random() - .5) * 1500, (Math.random() - .5) * 1500, color(Math.random()));
    a.raf((t, dt) => {
      dt = Math.min(dt, 1 / 30);
      if (m.in) {
        const x = m.x / o.w, y = 1 - m.y / o.h;
        if (lx !== null && (x !== lx || y !== ly)) doSplat(x, y, (x - lx) * SW * 90, (y - ly) * SH * 90, color(t * .1 % 1));
        lx = x; ly = y;
      } else { lx = null; if (Math.random() < .02) doSplat(Math.random(), Math.random(), (Math.random() - .5) * 1200, (Math.random() - .5) * 1200, color(Math.random())); }
      run(advect, vel.w, { V: vel.r, S: vel.r, tx, dt, diss: .995 }); vel.swap();
      run(divg, dv, { V: vel.r, tx });
      for (let i = 0; i < 20; i++) { run(pres, prs.w, { Pr: prs.r, D: dv, tx }); prs.swap(); }
      run(grad, vel.w, { Pr: prs.r, V: vel.r, tx }); vel.swap();
      run(advect, dye.w, { V: vel.r, S: dye.r, tx, dt, diss: .985 }); dye.swap();
      run(show, null, { S: dye.r });
    });
  },
},
{
  n: 'Interactive Particle System',
  p: `Draw a word ("HELLO") on a hidden canvas, sample its pixels every 5px and turn each filled pixel into a particle with a home position.
      Each frame particles spring back home (velocity += (home − pos) × .06, friction .82), the mouse pushes them away within 80px, and a click explodes them.
      Color particles by speed (purple when still, pink/orange when moving fast).`,
  h: `<div class="hint">hover to push · click to explode</div>`,
  c: `&{background:#07070a}`,
  js(b, a) {
    const o = a.canvas(), c = o.ctx, m = a.mouse(); let P = [];
    const build = () => {
      const w = Math.round(o.w), h = Math.round(o.h), off = document.createElement('canvas'); off.width = w; off.height = h;
      const x = off.getContext('2d'); x.fillStyle = '#fff'; x.font = `900 ${Math.min(h * .5, w * .22)}px Inter, sans-serif`; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText('HELLO', w / 2, h / 2);
      const d = x.getImageData(0, 0, w, h).data, old = P; P = [];
      for (let yy = 0; yy < h; yy += 5) for (let xx = 0; xx < w; xx += 5) if (d[(yy * w + xx) * 4 + 3] > 128) { const q = old[P.length]; P.push({ x: q ? q.x : Math.random() * w, y: q ? q.y : Math.random() * h, hx: xx, hy: yy, vx: 0, vy: 0 }); }
    };
    o.onresize = build; build(); document.fonts?.ready.then(() => a.alive() && build());
    a.on(b, 'click', () => P.forEach(p => { p.vx = (Math.random() - .5) * 50; p.vy = (Math.random() - .5) * 50; }));
    a.raf(() => {
      c.clearRect(0, 0, o.w, o.h);
      for (const p of P) {
        const dx = p.x - m.x, dy = p.y - m.y, d2 = dx * dx + dy * dy;
        if (m.in && d2 < 6400) { const d = Math.sqrt(d2) || 1, f = (80 - d) / 80 * 6; p.vx += dx / d * f; p.vy += dy / d * f; }
        p.vx += (p.hx - p.x) * .06; p.vy += (p.hy - p.y) * .06; p.vx *= .82; p.vy *= .82; p.x += p.vx; p.y += p.vy;
        const sp = Math.min(1, Math.hypot(p.vx, p.vy) / 8);
        c.fillStyle = `hsl(${265 - sp * 235},90%,${65 + sp * 10}%)`; c.fillRect(p.x - 1.5, p.y - 1.5, 3, 3);
      }
    });
  },
},
{
  n: 'Morphing Shapes',
  p: `Morph an SVG shape between a circle, a star, a square, a wobbly blob and a heart. Sample every shape as the same number of points (120) starting at the top,
      ease each point toward the target shape every frame, and redraw the path. Switch shape every 2.5s or on click. Fill with a pink→purple gradient.`,
  h: `<svg class="fill" viewBox="-150 -150 300 300" preserveAspectRatio="xMidYMid meet"><defs><linearGradient id="mg99" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#f472b6"/><stop offset="1" stop-color="#8b5cf6"/></linearGradient></defs><path fill="url(#mg99)"/></svg><div class="hint">click to morph</div>`,
  c: `&{background:#0c0c0f;cursor:pointer} & path{filter:drop-shadow(0 18px 30px rgba(139,92,246,.45))}`,
  js(b, a) {
    const N = 120, path = a.$('path');
    const along = verts => Array.from({ length: N }, (_, i) => { const e = i / N * verts.length, k = Math.floor(e), f = e - k, p = verts[k], q = verts[(k + 1) % verts.length]; return [lerp(p[0], q[0], f), lerp(p[1], q[1], f)]; });
    const ring = (n, R, r2) => Array.from({ length: n }, (_, i) => { const t = i / n * Math.PI * 2 - Math.PI / 2, rr = r2 && i % 2 ? r2 : R; return [rr * Math.cos(t), rr * Math.sin(t)]; });
    const shapes = [
      () => along(ring(N, 95)),
      () => along(ring(10, 110, 48)),
      () => along([[0, -95], [95, -95], [95, 0], [95, 95], [0, 95], [-95, 95], [-95, 0], [-95, -95]].map(([x, y]) => [x * .9, y * .9])),
      t => Array.from({ length: N }, (_, i) => { const a = i / N * Math.PI * 2 - Math.PI / 2, r = 88 + 14 * Math.sin(3 * a + t * 2) + 9 * Math.cos(5 * a - t * 1.5); return [r * Math.cos(a), r * Math.sin(a)]; }),
      () => Array.from({ length: N }, (_, i) => { const s = i / N * Math.PI * 2; return [5.6 * 16 * Math.pow(Math.sin(s), 3), -5.6 * (13 * Math.cos(s) - 5 * Math.cos(2 * s) - 2 * Math.cos(3 * s) - Math.cos(4 * s)) + 10]; }),
    ];
    let k = 0, cur = shapes[0](0), last = 0;
    a.on(b, 'click', () => { k = (k + 1) % shapes.length; last = performance.now(); });
    a.raf(t => {
      if (performance.now() - last > 2500) { k = (k + 1) % shapes.length; last = performance.now(); }
      const tg = shapes[k](t); cur = cur.map((p, i) => [lerp(p[0], tg[i][0], .1), lerp(p[1], tg[i][1], .1)]);
      path.setAttribute('d', 'M' + cur.map(p => p[0].toFixed(1) + ' ' + p[1].toFixed(1)).join('L') + 'Z');
    });
  },
},
{
  n: 'Magnetic Grid',
  p: `Draw a grid of short lines on canvas (every 26px) that all rotate to point at the cursor. Lines near the cursor get longer, thicker, brighter and are pulled
      slightly toward it (falloff over 220px); colors shift from blue to pink with proximity. When the mouse is away, an invisible point wanders so it keeps moving.`,
  c: `&{background:#07070a}`,
  js(b, a) {
    const o = a.canvas(), c = o.ctx, m = a.mouse(), S = 26; let G = [], mx = 0, my = 0;
    o.onresize = () => { G = []; for (let y = S / 2; y < o.h; y += S) for (let x = S / 2; x < o.w; x += S) G.push({ x, y }); };
    o.onresize();
    a.raf(t => {
      const tx = m.in ? m.x : o.w / 2 + Math.cos(t * .7) * o.w * .3, ty = m.in ? m.y : o.h / 2 + Math.sin(t * 1.1) * o.h * .3;
      mx = lerp(mx, tx, .12); my = lerp(my, ty, .12);
      c.clearRect(0, 0, o.w, o.h); c.lineCap = 'round';
      for (const g of G) {
        const dx = mx - g.x, dy = my - g.y, d = Math.hypot(dx, dy), an = Math.atan2(dy, dx), k = Math.max(0, 1 - d / 220), L = 4 + k * 10;
        const px = g.x + dx * k * .18, py = g.y + dy * k * .18, cx = Math.cos(an) * L, cy = Math.sin(an) * L;
        c.strokeStyle = `hsla(${210 + k * 110},90%,${55 + k * 15}%,${.25 + k * .75})`; c.lineWidth = 1.5 + k * 1.5;
        c.beginPath(); c.moveTo(px - cx, py - cy); c.lineTo(px + cx, py + cy); c.stroke();
      }
    });
  },
},
{
  n: 'Gooey Metaballs',
  p: `Create gooey metaballs with an SVG filter: feGaussianBlur (stdDeviation 12) followed by feColorMatrix that boosts alpha contrast (0 0 0 22 −9),
      applied to a container of circles. Several balls orbit the center with CSS animations and merge like liquid; one more ball follows the mouse and melts into them.`,
  h: `<svg width="0" height="0" style="position:absolute"><filter id="goo-mb"><feGaussianBlur in="SourceGraphic" stdDeviation="12" result="b"/><feColorMatrix in="b" mode="matrix" values="1 0 0 0 0  0 1 0 0 0  0 0 1 0 0  0 0 0 22 -9"/></filter></svg>
      <div class="gw"><i class="c"></i><i class="o o1"></i><i class="o o2"></i><i class="o o3"></i><i class="o o4"></i><i class="mb"></i></div><div class="hint">move the mouse into the blobs</div>`,
  c: `&{background:#0a0a0a}
      & .gw{position:absolute;inset:0;filter:url(#goo-mb)}
      & .gw i{position:absolute;left:50%;top:50%;border-radius:50%;background:linear-gradient(135deg,#fb923c,#f43f5e)}
      & .c{width:90px;height:90px;margin:-45px}
      & .o{width:52px;height:52px;margin:-26px;animation:orb 6s ease-in-out infinite}
      & .o2{animation-duration:7.5s;animation-direction:reverse} & .o3{animation-duration:9s;animation-delay:-3s} & .o4{animation-duration:5s;animation-delay:-1s;animation-direction:reverse}
      & .gw .mb{left:0;top:0;width:64px;height:64px;margin:-32px}
      @keyframes orb{0%{transform:rotate(0) translateX(100px)}50%{transform:rotate(180deg) translateX(40px)}100%{transform:rotate(360deg) translateX(100px)}}`,
  js(b, a) {
    const mb = a.$('.mb'), m = a.mouse(); let x = b.clientWidth / 2, y = b.clientHeight / 2;
    a.raf(() => {
      x = lerp(x, m.in ? m.x : b.clientWidth / 2, .1); y = lerp(y, m.in ? m.y : b.clientHeight / 2, .1);
      mb.style.transform = `translate(${x}px,${y}px)`;
    });
  },
},
]);
