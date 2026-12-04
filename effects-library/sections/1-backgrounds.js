const NOISE_SVG = `url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='220' height='220'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='.85' numOctaves='3' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23n)'/%3E%3C/svg%3E")`;

section('backgrounds', 'Backgrounds & Visual Effects', 'Backgrounds', [
{
  n: 'Mesh Gradient',
  p: `Create a full-screen mesh gradient background. Use 4 large blurred circles (colors #7c3aed, #06b6d4, #f472b6, #facc15) on a dark base (#0d0b1f), blur 55px.
      Each circle slowly drifts and scales with CSS keyframes (16–25s, alternate) so the colors blend like a living mesh. Pure HTML/CSS, no libraries.`,
  h: `<div class="m"><i></i><i></i><i></i><i></i></div>`,
  c: `&{background:#0d0b1f}
      & .m{position:absolute;inset:-25%;filter:blur(55px)}
      & .m i{position:absolute;width:55%;height:60%;border-radius:50%;animation:mesh1 16s ease-in-out infinite alternate}
      & .m i:nth-child(1){background:#7c3aed;left:5%;top:5%}
      & .m i:nth-child(2){background:#06b6d4;right:5%;top:10%;animation-duration:19s;animation-direction:alternate-reverse}
      & .m i:nth-child(3){background:#f472b6;left:20%;bottom:0;animation-duration:22s}
      & .m i:nth-child(4){background:#facc15;right:15%;bottom:5%;opacity:.55;animation-duration:25s;animation-direction:alternate-reverse}
      @keyframes mesh1{0%{transform:translate(0,0) scale(1)}50%{transform:translate(18%,12%) scale(1.25)}100%{transform:translate(-12%,20%) scale(.9)}}`,
},
{
  n: 'Aurora Background',
  p: `Create an aurora (northern lights) background: two layers of repeating-linear-gradient at 100deg (blues #3b82f6/#a5b4fc and greens #34d399/#22d3ee) with background-size 300% 200%,
      blur 12px, slowly animating background-position (24s linear infinite). Fade it out with a radial mask from the top-right corner. Dark base #05060a. CSS only.`,
  h: `<div class="au"></div><div class="au g"></div>`,
  c: `&{background:#05060a}
      & .au{position:absolute;inset:-10px;opacity:.75;filter:blur(12px);
        -webkit-mask-image:radial-gradient(ellipse at 80% 0%,#000 15%,transparent 70%);mask-image:radial-gradient(ellipse at 80% 0%,#000 15%,transparent 70%);
        background-image:repeating-linear-gradient(100deg,#05060a 0%,#05060a 7%,transparent 10%,transparent 12%,#05060a 16%),repeating-linear-gradient(100deg,#3b82f6 10%,#a5b4fc 15%,#93c5fd 20%,#ddd6fe 25%,#60a5fa 30%);
        background-size:300% 200%;animation:aur1 24s linear infinite}
      & .g{opacity:.45;-webkit-mask-image:radial-gradient(ellipse at 20% 10%,#000 10%,transparent 65%);mask-image:radial-gradient(ellipse at 20% 10%,#000 10%,transparent 65%);
        background-image:repeating-linear-gradient(100deg,#05060a 0%,#05060a 7%,transparent 10%,transparent 12%,#05060a 16%),repeating-linear-gradient(100deg,#34d399 10%,#22d3ee 18%,#a7f3d0 24%,#2dd4bf 30%);
        animation-duration:34s;animation-direction:reverse}
      @keyframes aur1{from{background-position:50% 50%,50% 50%}to{background-position:350% 50%,350% 50%}}`,
},
{
  n: 'Animated Gradient',
  p: `Make a background with a linear-gradient at -45deg through #ee7752, #e73c7e, #23a6d5, #23d5ab. Set background-size to 400% 400% and animate background-position
      from 0% 50% to 100% 50% and back (12s ease infinite) so the colors slowly flow. CSS only.`,
  h: `<div class="ag"></div>`,
  c: `& .ag{position:absolute;inset:0;background:linear-gradient(-45deg,#ee7752,#e73c7e,#23a6d5,#23d5ab);background-size:400% 400%;animation:ag1 12s ease infinite}
      @keyframes ag1{0%{background-position:0% 50%}50%{background-position:100% 50%}100%{background-position:0% 50%}}`,
},
{
  n: 'Radial Gradient',
  p: `Create a dark (#07070c) section with soft radial-gradient glows: a big purple glow (rgba(124,58,237,.75)) coming from just above the top center,
      a cyan glow in the bottom-right and a faint pink one on the left. Let the whole layer gently "breathe" (opacity and scale, 6s ease-in-out alternate). CSS only.`,
  h: `<div class="r1"></div>`,
  c: `&{background:#07070c}
      & .r1{position:absolute;inset:0;background:radial-gradient(60% 55% at 50% -10%,rgba(124,58,237,.75),transparent 70%),radial-gradient(40% 40% at 90% 110%,rgba(6,182,212,.5),transparent 70%),radial-gradient(30% 35% at 0% 80%,rgba(244,114,182,.35),transparent 70%);animation:rad1 6s ease-in-out infinite alternate}
      @keyframes rad1{to{opacity:.6;transform:scale(1.08)}}`,
},
{
  n: 'Conic Gradient',
  p: `Make a rotating conic-gradient background: register a CSS @property --angle (<angle>), use conic-gradient(from var(--angle), #f43f5e, #f59e0b, #84cc16, #06b6d4, #8b5cf6, #f43f5e),
      blur it 40px and animate --angle to 360deg (10s linear infinite). In the center add a thin spinning ring made from a conic gradient masked into a circle outline.`,
  h: `<div class="cg"></div><div class="ring"></div>`,
  c: `@property --cang{syntax:'<angle>';inherits:false;initial-value:0deg}
      & .cg{position:absolute;inset:-30%;background:conic-gradient(from var(--cang),#f43f5e,#f59e0b,#84cc16,#06b6d4,#8b5cf6,#f43f5e);filter:blur(40px) saturate(1.2);opacity:.85;animation:cg1 10s linear infinite}
      & .ring{position:absolute;left:50%;top:50%;width:150px;height:150px;margin:-75px;border-radius:50%;background:conic-gradient(from var(--cang),#fff,transparent 30%,#fff 60%,transparent 90%);
        -webkit-mask:radial-gradient(closest-side,transparent 86%,#000 88%);mask:radial-gradient(closest-side,transparent 86%,#000 88%);animation:cg1 4s linear infinite}
      @keyframes cg1{to{--cang:360deg}}`,
},
{
  n: 'Glassmorphism',
  p: `Create a frosted glass card over colorful moving blobs. Card: background rgba(255,255,255,.08), 1px border rgba(255,255,255,.18), border-radius 20px,
      backdrop-filter: blur(18px) saturate(160%), soft shadow. Behind it, 3 blurred colored circles (#a855f7, #06b6d4, #f43f5e) floating slowly. Include a title and two placeholder bars inside the card.`,
  h: `<i class="bl b1"></i><i class="bl b2"></i><i class="bl b3"></i>
      <div class="center"><div class="glass"><div class="gt">Glass panel</div><div class="gs">backdrop-filter: blur(18px)</div><div class="bar"></div><div class="bar s"></div></div></div>`,
  c: `&{background:#0b0b14}
      & .bl{position:absolute;border-radius:50%;filter:blur(6px);animation:gm1 9s ease-in-out infinite alternate}
      & .b1{width:160px;height:160px;background:#a855f7;left:18%;top:12%}
      & .b2{width:120px;height:120px;background:#06b6d4;right:20%;top:45%;animation-duration:11s;animation-direction:alternate-reverse}
      & .b3{width:90px;height:90px;background:#f43f5e;left:42%;bottom:8%;animation-duration:7s}
      @keyframes gm1{to{transform:translate(40px,-25px) scale(1.15)}}
      & .glass{width:270px;padding:22px;border-radius:20px;background:rgba(255,255,255,.08);border:1px solid rgba(255,255,255,.18);
        backdrop-filter:blur(18px) saturate(160%);-webkit-backdrop-filter:blur(18px) saturate(160%);box-shadow:0 20px 50px rgba(0,0,0,.35)}
      & .gt{font:700 20px var(--f);color:#fff} & .gs{font:12px ui-monospace,monospace;color:rgba(255,255,255,.6);margin:4px 0 18px}
      & .bar{height:10px;border-radius:6px;background:rgba(255,255,255,.25);margin-top:8px} & .bar.s{width:60%}`,
},
{
  n: 'Noise / Grain Texture',
  p: `Add a film-grain texture on top of a gradient background. Generate the noise with an inline SVG feTurbulence (fractalNoise, baseFrequency .85, 3 octaves) used as a data-URI background image,
      put it on an oversized layer with opacity .35 and mix-blend-mode overlay, and jitter it with a steps(5) keyframe animation so the grain feels alive.`,
  h: `<div class="base"></div><div class="gr"></div>`,
  c: `& .base{position:absolute;inset:0;background:radial-gradient(circle at 30% 30%,#fb923c,transparent 55%),radial-gradient(circle at 75% 70%,#6366f1,transparent 55%),#1e1b4b}
      & .gr{position:absolute;inset:-100%;background-image:${NOISE_SVG};opacity:.35;mix-blend-mode:overlay;animation:grain1 .9s steps(5) infinite}
      @keyframes grain1{0%{transform:translate(0,0)}20%{transform:translate(-5%,3%)}40%{transform:translate(4%,-6%)}60%{transform:translate(-3%,7%)}80%{transform:translate(6%,2%)}100%{transform:translate(0,0)}}`,
},
{
  n: 'Particle Background',
  p: `Make a canvas particle background: about one particle per 3500px² of area, radius 0.4–2.2px, color #c4b5fd. Particles float slowly upward with a gentle sine sway,
      twinkle (alpha pulsing) and wrap back to the bottom when they leave the top. Dark radial background (#1e1b4b to #05050a). Handle devicePixelRatio and resize.`,
  c: `&{background:radial-gradient(ellipse at bottom,#1e1b4b,#05050a)}`,
  js(b, a) {
    const o = a.canvas(), c = o.ctx; let P = [];
    o.onresize = () => { P = Array.from({ length: Math.round(o.w * o.h / 3500) }, () => ({ x: Math.random() * o.w, y: Math.random() * o.h, r: Math.random() * 1.8 + .4, s: Math.random() * .4 + .1, ph: Math.random() * 6 })); };
    o.onresize();
    a.raf(t => {
      c.clearRect(0, 0, o.w, o.h); c.fillStyle = '#c4b5fd';
      for (const p of P) {
        p.y -= p.s; p.x += Math.sin(t + p.ph) * .2;
        if (p.y < -5) { p.y = o.h + 5; p.x = Math.random() * o.w; }
        c.globalAlpha = .3 + .7 * Math.abs(Math.sin(t * 1.5 + p.ph));
        c.beginPath(); c.arc(p.x, p.y, p.r, 0, 7); c.fill();
      }
      c.globalAlpha = 1;
    });
  },
},
{
  n: 'Particle Network',
  p: `Build a "constellation" canvas: dots moving slowly and bouncing off the edges, with lines drawn between any two dots closer than 110px (line opacity fades with distance).
      The mouse acts as an extra dot that connects to everything within 150px. Colors: dots #e0f2fe, lines rgba(125,211,252,…). Handle resize and devicePixelRatio.`,
  c: `&{background:#020617}`,
  js(b, a) {
    const o = a.canvas(), c = o.ctx, m = a.mouse(); let P = [];
    o.onresize = () => { P = Array.from({ length: Math.round(o.w * o.h / 6000) }, () => ({ x: Math.random() * o.w, y: Math.random() * o.h, vx: (Math.random() - .5) * .6, vy: (Math.random() - .5) * .6 })); };
    o.onresize();
    a.raf(() => {
      c.clearRect(0, 0, o.w, o.h);
      for (const p of P) { p.x += p.vx; p.y += p.vy; if (p.x < 0 || p.x > o.w) p.vx *= -1; if (p.y < 0 || p.y > o.h) p.vy *= -1; }
      const pts = m.in ? [...P, { x: m.x, y: m.y, m: 1 }] : P;
      for (let i = 0; i < pts.length; i++) for (let j = i + 1; j < pts.length; j++) {
        const d = Math.hypot(pts[i].x - pts[j].x, pts[i].y - pts[j].y), L = pts[j].m ? 150 : 110;
        if (d < L) { c.strokeStyle = `rgba(125,211,252,${1 - d / L})`; c.lineWidth = pts[j].m ? 1 : .6; c.beginPath(); c.moveTo(pts[i].x, pts[i].y); c.lineTo(pts[j].x, pts[j].y); c.stroke(); }
      }
      c.fillStyle = '#e0f2fe'; for (const p of P) { c.beginPath(); c.arc(p.x, p.y, 1.8, 0, 7); c.fill(); }
    });
  },
},
{
  n: 'Starfield Background',
  p: `Create a 3D warp starfield on canvas: 500 stars with x/y in -1..1 and depth z in 0..1, projected as x/z from the center. Each frame z decreases; draw a streak from the previous
      projected position to the new one, brighter and thicker as stars get closer, and respawn stars that pass the viewer. Speed is slow by default and ramps up to warp speed on hover.`,
  h: `<div class="hint">hover to warp</div>`,
  c: `&{background:#020208}`,
  js(b, a) {
    const o = a.canvas(), c = o.ctx, m = a.mouse();
    const S = Array.from({ length: 500 }, () => ({ x: (Math.random() - .5) * 2, y: (Math.random() - .5) * 2, z: Math.random() }));
    let sp = .15;
    a.raf((t, dt) => {
      sp = lerp(sp, m.in ? 1.3 : .15, .04);
      c.fillStyle = 'rgba(2,2,8,.35)'; c.fillRect(0, 0, o.w, o.h);
      const cx = o.w / 2, cy = o.h / 2, f = o.w * .25;
      for (const s of S) {
        const pz = s.z; s.z -= sp * dt;
        if (s.z <= .01) { s.x = (Math.random() - .5) * 2; s.y = (Math.random() - .5) * 2; s.z = 1; continue; }
        const x = cx + s.x / s.z * f, y = cy + s.y / s.z * f, px = cx + s.x / pz * f, py = cy + s.y / pz * f;
        if (x < 0 || x > o.w || y < 0 || y > o.h) { s.z = 0; continue; }
        c.strokeStyle = `rgba(255,255,255,${1 - s.z})`; c.lineWidth = (1 - s.z) * 2.2;
        c.beginPath(); c.moveTo(px, py); c.lineTo(x, y); c.stroke();
      }
    });
  },
},
{
  n: 'Dot Grid Background',
  p: `Make a dot grid background: radial-gradient(#3f3f46 1.2px, transparent 1.4px) with background-size 22px, faded at the edges with a radial mask.
      Add a second identical layer with brighter purple dots (#a78bfa) that is only visible in a 140px circle around the cursor (mask-image using CSS variables --x/--y set from JS on pointermove).`,
  h: `<div class="dots"></div><div class="dots hot"></div>`,
  c: `&{background:#09090b}
      & .dots{position:absolute;inset:0;background-image:radial-gradient(#52525b 1.3px,transparent 1.5px);background-size:22px 22px;
        -webkit-mask-image:radial-gradient(ellipse at center,#000 40%,transparent 85%);mask-image:radial-gradient(ellipse at center,#000 40%,transparent 85%)}
      & .hot{background-image:radial-gradient(#a78bfa 1.6px,transparent 1.8px);
        -webkit-mask-image:radial-gradient(140px circle at var(--x,-300px) var(--y,-300px),#000,transparent);mask-image:radial-gradient(140px circle at var(--x,-300px) var(--y,-300px),#000,transparent)}`,
  js(b, a) {
    a.on(b, 'pointermove', e => { const r = b.getBoundingClientRect(); b.style.setProperty('--x', e.clientX - r.left + 'px'); b.style.setProperty('--y', e.clientY - r.top + 'px'); });
    a.on(b, 'pointerleave', () => { b.style.setProperty('--x', '-300px'); });
  },
},
{
  n: 'Grid Background',
  p: `Create a moving line grid background: two linear-gradients (1px lines, rgba(255,255,255,.07)) at 0deg and 90deg, background-size 40px, slowly panning downward
      (animate background-position by 40px, 4s linear infinite). Fade the edges with an elliptical mask and add a soft cyan glow at the top center. Base #060608.`,
  h: `<div class="gd"></div><div class="glow"></div>`,
  c: `&{background:#060608}
      & .gd{position:absolute;inset:0;background-image:linear-gradient(rgba(255,255,255,.1) 1px,transparent 1px),linear-gradient(90deg,rgba(255,255,255,.1) 1px,transparent 1px);
        background-size:40px 40px;animation:grid1 4s linear infinite;
        -webkit-mask-image:radial-gradient(ellipse 70% 65% at 50% 40%,#000,transparent);mask-image:radial-gradient(ellipse 70% 65% at 50% 40%,#000,transparent)}
      & .glow{position:absolute;left:50%;top:-35%;width:70%;height:70%;transform:translateX(-50%);background:radial-gradient(closest-side,rgba(56,189,248,.4),transparent);filter:blur(20px)}
      @keyframes grid1{to{background-position:0 40px,0 40px}}`,
},
{
  n: 'Blob Background',
  p: `Make organic morphing blobs: 3 colored divs (#f97316, #db2777, #7c3aed) with mix-blend-mode screen and slight blur, each animating its 8-value border-radius
      (e.g. 42% 58% 70% 30% / 45% 45% 55% 55%) plus translate and rotate in a 9–13s ease-in-out loop with different delays, so they wobble like liquid.`,
  h: `<i class="bb"></i><i class="bb"></i><i class="bb"></i>`,
  c: `&{background:#0c0a09}
      & .bb{position:absolute;width:190px;height:190px;filter:blur(6px);opacity:.9;mix-blend-mode:screen;animation:blob1 9s ease-in-out infinite}
      & .bb:nth-child(1){background:#f97316;left:15%;top:15%}
      & .bb:nth-child(2){background:#db2777;left:38%;top:30%;animation-delay:-3s;animation-duration:11s}
      & .bb:nth-child(3){background:#7c3aed;left:56%;top:8%;animation-delay:-6s;animation-duration:13s}
      @keyframes blob1{0%,100%{border-radius:42% 58% 70% 30%/45% 45% 55% 55%;transform:translate(0,0) rotate(0)}
        33%{border-radius:70% 30% 46% 54%/30% 29% 71% 70%;transform:translate(30px,-20px) rotate(60deg)}
        66%{border-radius:28% 72% 33% 67%/60% 33% 67% 40%;transform:translate(-20px,30px) rotate(-40deg)}}`,
},
]);
