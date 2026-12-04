// shapes for the Image Masking demo: 40-point polygons so clip-path can animate between them
const MASK_SHAPES = (() => {
  const N = 40, P = (f) => 'polygon(' + Array.from({ length: N }, (_, i) => { const t = i / N * Math.PI * 2 - Math.PI / 2, r = f(t); return `${(50 + r * Math.cos(t)).toFixed(2)}% ${(50 + r * Math.sin(t)).toFixed(2)}%`; }).join(',') + ')';
  const poly = (n, R) => t => { const s = Math.PI * 2 / n, k = ((t + Math.PI / 2) % s + s) % s; return R * Math.cos(Math.PI / n) / Math.cos(k - s / 2); };
  return [P(() => 50), P(t => 38 + 12 * Math.cos(5 * (t + Math.PI / 2))), P(poly(6, 50)), P(poly(4, 62)), P(poly(3, 60))];
})();

section('cards', 'Cards, Containers & Layouts', 'Cards & Layouts', [
{
  n: 'Bento Grid',
  p: `Build a bento grid: a 4-column, 2-row CSS grid with 12px gaps where one tile spans 2×2 (analytics with a sparkline), one spans 2 columns, and two are single tiles.
      Dark tiles (#141418) with 1px borders, 16px radius, content aligned to the bottom; tiles scale to 1.03 on hover with a springy transition.`,
  h: `<div class="bento">
      <div class="t a"><svg viewBox="0 0 200 60" preserveAspectRatio="none"><path d="M0 50 L20 44 L40 47 L60 32 L80 36 L100 22 L120 28 L140 14 L160 18 L180 6 L200 10" fill="none" stroke="#a78bfa" stroke-width="2.5"/></svg><b>Analytics</b><span>+38% this week</span></div>
      <div class="t b"><b>⚡</b><span>Fast</span></div><div class="t c"><b>12k</b><span>users</span></div>
      <div class="t d"><b>Design system</b><span>48 components</span></div></div>`,
  c: `&{background:#0a0a0c}
      & .bento{position:absolute;inset:14px;display:grid;grid-template-columns:repeat(4,1fr);grid-template-rows:repeat(2,1fr);gap:12px}
      & .t{border-radius:16px;background:#141418;border:1px solid #26262c;padding:16px;display:flex;flex-direction:column;justify-content:flex-end;color:#fafafa;overflow:hidden;position:relative;
        transition:transform .35s cubic-bezier(.34,1.56,.64,1),border-color .3s}
      & .t:hover{transform:scale(1.03);border-color:#52525b;z-index:1}
      & .a{grid-column:span 2;grid-row:span 2;background:linear-gradient(160deg,#2e1065,#141418 65%)}
      & .a svg{position:absolute;left:16px;right:16px;top:24px;width:calc(100% - 32px);height:50%}
      & .d{grid-column:span 2;background:linear-gradient(120deg,#141418 40%,#0c4a6e)}
      & b{font:700 18px var(--f)} & span{font:13px var(--f);color:#a1a1aa}`,
},
{
  n: 'Glass Cards',
  p: `Create three frosted glass cards over colorful blobs: background linear-gradient(135deg, rgba(255,255,255,.18), rgba(255,255,255,.05)), 1px white 22% border,
      backdrop-filter blur(16px), 20px radius. Fan them slightly (rotate -6deg, 0, 6deg); the hovered card straightens and lifts with a spring.`,
  h: `<i class="bl x1"></i><i class="bl x2"></i><div class="center"><div class="rw">
      ${[['Basic', '$9'], ['Pro', '$19'], ['Team', '$49']].map(([n, p], i) => `<div class="gc" style="--r:${(i - 1) * 6}deg"><small>${n}</small><b>${p}</b><span>per month</span><i></i><i></i></div>`).join('')}</div></div>`,
  c: `&{background:#0b0b14}
      & .bl{position:absolute;border-radius:50%;filter:blur(4px)}
      & .x1{width:200px;height:200px;background:#f43f5e;left:12%;top:-20px} & .x2{width:220px;height:220px;background:#6366f1;right:8%;bottom:-40px}
      & .rw{display:flex;gap:16px}
      & .gc{width:130px;height:180px;border-radius:20px;padding:16px;color:#fff;display:flex;flex-direction:column;gap:2px;transform:rotate(var(--r));
        background:linear-gradient(135deg,rgba(255,255,255,.18),rgba(255,255,255,.05));border:1px solid rgba(255,255,255,.22);backdrop-filter:blur(16px);-webkit-backdrop-filter:blur(16px);
        box-shadow:0 20px 40px rgba(0,0,0,.25);transition:transform .4s cubic-bezier(.34,1.56,.64,1)}
      & .gc:hover{transform:translateY(-10px)}
      & small{font:600 12px var(--f);opacity:.75;text-transform:uppercase;letter-spacing:.06em} & b{font:800 30px var(--f)} & span{font:12px var(--f);opacity:.7;margin-bottom:auto}
      & .gc i{height:7px;border-radius:4px;background:rgba(255,255,255,.3);margin-top:6px} & .gc i+i{width:60%}`,
},
{
  n: 'Hover Cards',
  p: `Make a 3D tilt card: on pointermove compute the pointer position inside the card (0–1) and set transform: rotateX((y-.5)*-18deg) rotateY((x-.5)*18deg) with perspective,
      move a radial white glare to the pointer, and lift the text layer with translateZ(40px) (transform-style: preserve-3d). Ease back to flat on leave.`,
  h: `<div class="center" style="perspective:800px"><div class="tc"><div class="glare"></div><div class="in"><b>Tilt me</b><span>3D hover card with glare</span></div></div></div>`,
  c: `&{background:#0c0c0f}
      & .tc{position:relative;width:250px;height:170px;border-radius:20px;background:linear-gradient(135deg,#4f46e5,#9333ea 50%,#db2777);transform-style:preserve-3d;
        transition:transform .5s cubic-bezier(.2,.8,.2,1);box-shadow:0 25px 50px -15px rgba(147,51,234,.6)}
      & .tc.act{transition:transform .08s linear}
      & .in{position:absolute;inset:0;padding:22px;display:flex;flex-direction:column;justify-content:flex-end;color:#fff;transform:translateZ(40px)}
      & b{font:800 24px var(--f)} & span{font:14px var(--f);opacity:.85}
      & .glare{position:absolute;inset:0;border-radius:inherit;background:radial-gradient(circle at var(--gx,50%) var(--gy,50%),rgba(255,255,255,.45),transparent 55%);opacity:0;transition:opacity .3s;pointer-events:none}
      & .tc:hover .glare{opacity:1}`,
  js(b, a) {
    const c = a.$('.tc');
    a.on(c, 'pointermove', e => {
      const r = c.getBoundingClientRect(), x = (e.clientX - r.left) / r.width, y = (e.clientY - r.top) / r.height;
      c.classList.add('act'); c.style.transform = `rotateX(${(y - .5) * -18}deg) rotateY(${(x - .5) * 18}deg)`;
      c.style.setProperty('--gx', x * 100 + '%'); c.style.setProperty('--gy', y * 100 + '%');
    });
    a.on(c, 'pointerleave', () => { c.classList.remove('act'); c.style.transform = ''; });
  },
},
{
  n: '3D Flip Cards',
  p: `Build flip cards with a front and back face: the inner element has transform-style: preserve-3d and a 0.7s transition; both faces use backface-visibility: hidden
      and the back starts rotated 180deg. One card flips horizontally on hover (rotateY), the other flips vertically on click (rotateX).`,
  h: `<div class="center"><div class="r">
      <div class="fc h"><div class="fi"><div class="f">Hover me<small>flips sideways</small></div><div class="k">Here is the back side with more details.</div></div></div>
      <div class="fc v"><div class="fi"><div class="f">Click me<small>flips up</small></div><div class="k">Click again to flip it back.</div></div></div></div></div>`,
  c: `&{background:#0c0c0f}
      & .r{display:flex;gap:24px}
      & .fc{width:160px;height:200px;perspective:900px;cursor:pointer}
      & .fi{position:relative;width:100%;height:100%;transition:transform .7s cubic-bezier(.4,.2,.2,1);transform-style:preserve-3d}
      & .h:hover .fi{transform:rotateY(180deg)} & .v.on .fi{transform:rotateX(180deg)}
      & .f,& .k{position:absolute;inset:0;border-radius:18px;backface-visibility:hidden;-webkit-backface-visibility:hidden;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:6px;font:700 18px var(--f);color:#fff;text-align:center;padding:16px}
      & .f{background:linear-gradient(135deg,#0ea5e9,#6366f1)} & .v .f{background:linear-gradient(135deg,#f97316,#db2777)}
      & .k{background:#18181b;border:1px solid #3f3f46;transform:rotateY(180deg);font-weight:500;font-size:14px;color:#d4d4d8}
      & .v .k{transform:rotateX(180deg)}
      & small{font:500 12px var(--f);opacity:.8}`,
  js(b, a) { const v = a.$('.v'); a.on(v, 'click', () => v.classList.toggle('on')); },
},
{
  n: 'Floating Cards',
  p: `Make UI cards that float: each card bobs up and down (translateY -14px) and rocks slightly (rotate ±3deg) with a 5–7s ease-in-out infinite animation and different delays.
      Add mouse parallax using the separate CSS translate property, with each card moving a different amount based on its depth.`,
  h: `<div class="fl c1" style="--r:-3deg;--d:18"><span class="dot"></span><div><b>New order</b><small>2 min ago</small></div></div>
      <div class="fl c2" style="--r:2deg;--d:30"><small>Revenue</small><b class="big">$8,240</b><small class="up">▲ 12% this month</small></div>
      <div class="fl c3" style="--r:-2deg;--d:10"><div class="av"></div><div><b>Ana López</b><small>joined your team</small></div></div>`,
  c: `&{background:radial-gradient(circle at 50% 40%,#1e1b4b,#09090b 70%)}
      & .fl{position:absolute;display:flex;gap:10px;align-items:center;padding:14px 16px;border-radius:16px;background:rgba(24,24,27,.9);border:1px solid #2e2e35;box-shadow:0 20px 40px rgba(0,0,0,.45);color:#fafafa;
        animation:flt 6s ease-in-out infinite;translate:calc(var(--mx,0) * var(--d) * 1px) calc(var(--my,0) * var(--d) * 1px);transition:translate .3s ease-out}
      & .c1{left:8%;top:16%} & .c2{right:9%;top:30%;flex-direction:column;align-items:flex-start;gap:0;animation-delay:-2s;animation-duration:7s} & .c3{left:22%;bottom:12%;animation-delay:-4s;animation-duration:5.5s}
      & b{display:block;font:700 14px var(--f)} & small{display:block;font:12px var(--f);color:#a1a1aa}
      & .big{font-size:26px;margin:2px 0} & .up{color:#4ade80}
      & .dot{width:10px;height:10px;border-radius:50%;background:#4ade80;box-shadow:0 0 12px #4ade80}
      & .av{width:34px;height:34px;border-radius:50%;background:linear-gradient(135deg,#f472b6,#a78bfa)}
      @keyframes flt{0%,100%{transform:translateY(0) rotate(var(--r))}50%{transform:translateY(-14px) rotate(calc(var(--r) * -1))}}`,
  js(b, a) {
    a.on(b, 'pointermove', e => { const r = b.getBoundingClientRect(); b.style.setProperty('--mx', ((e.clientX - r.left) / r.width - .5).toFixed(3)); b.style.setProperty('--my', ((e.clientY - r.top) / r.height - .5).toFixed(3)); });
    a.on(b, 'pointerleave', () => { b.style.setProperty('--mx', 0); b.style.setProperty('--my', 0); });
  },
},
{
  n: 'Masonry Grid',
  p: `Make a Pinterest-style masonry grid with CSS columns (columns: 3 140px; column-gap 12px): images of different heights, each with break-inside: avoid,
      12px radius and margin-bottom 12px. On hover, an image zooms slightly and brightens. Lazy-load the images.`,
  h: `<div class="sc"><div class="ms">${[180, 120, 220, 150, 200, 130, 170, 240, 140, 190, 160, 210].map((h, i) => `<img loading="lazy" src="${IMG('mas' + i, 300, h * 2)}" style="height:${h}px" alt="">`).join('')}</div></div>`,
  c: `& .ms{columns:3 140px;column-gap:12px;padding:12px}
      & .ms img{width:100%;display:block;margin-bottom:12px;border-radius:12px;break-inside:avoid;object-fit:cover;background:#18181b;transition:transform .4s cubic-bezier(.2,.8,.2,1),filter .4s}
      & .ms img:hover{transform:scale(1.03);filter:brightness(1.12)}`,
},
{
  n: 'Card Carousel',
  p: `Build a card carousel with native scroll-snap (scroll-snap-type: x mandatory, cards snap to center). On scroll, scale and fade each card by its distance
      from the center (center card 1.0 and fully opaque, others .85 and 50%). Round prev/next buttons call scrollBy with smooth behavior. Hide the scrollbar.`,
  h: `<div class="tk">${['Lisbon', 'Kyoto', 'Oaxaca', 'Reykjavík', 'Marrakesh', 'Hanoi', 'Cusco'].map((t, i) => `<div class="cd" style="background-image:linear-gradient(transparent 55%,rgba(0,0,0,.6)),url(${IMG('car' + i, 360, 440)})">${t}</div>`).join('')}</div>
      <button class="nv p" aria-label="Previous">‹</button><button class="nv n" aria-label="Next">›</button>`,
  c: `&{background:#0c0c0f}
      & .tk{position:absolute;inset:0;display:flex;gap:16px;align-items:center;overflow-x:auto;scroll-snap-type:x mandatory;padding:0 calc(50% - 90px);scrollbar-width:none}
      & .tk::-webkit-scrollbar{display:none}
      & .cd{flex:none;width:180px;height:230px;border-radius:18px;scroll-snap-align:center;background-size:cover;background-position:center;transform:scale(var(--s,.85));opacity:var(--o,.5);
        display:flex;align-items:flex-end;padding:14px;color:#fff;font:700 17px var(--f)}
      & .nv{position:absolute;top:50%;margin-top:-20px;width:40px;height:40px;border-radius:50%;border:0;background:rgba(255,255,255,.92);color:#000;font-size:22px;line-height:1;z-index:2;transition:transform .15s}
      & .nv:active{transform:scale(.9)} & .p{left:12px} & .n{right:12px}`,
  js(b, a) {
    const tk = a.$('.tk'), cds = a.$$('.cd');
    const upd = () => { const mid = tk.scrollLeft + tk.clientWidth / 2; cds.forEach(c => { const d = Math.min(1, Math.abs(c.offsetLeft + c.offsetWidth / 2 - mid) / 220); c.style.setProperty('--s', 1 - d * .15); c.style.setProperty('--o', 1 - d * .5); }); };
    a.on(tk, 'scroll', upd, { passive: true }); upd();
    a.on(a.$('.p'), 'click', () => tk.scrollBy({ left: -196, behavior: 'smooth' }));
    a.on(a.$('.n'), 'click', () => tk.scrollBy({ left: 196, behavior: 'smooth' }));
  },
},
{
  n: 'Overlapping Cards',
  p: `Stack 4 cards on top of each other like a messy deck (small rotations). On hover of the deck they spread out into a fan with translateX and rotate
      (spring easing), and the card under the pointer lifts up a little using the separate translate property.`,
  h: `<div class="center"><div class="deck">${['Ocean', 'Forest', 'Desert', 'Snow'].map((t, i) => `<div class="oc" style="background-image:linear-gradient(transparent 50%,rgba(0,0,0,.6)),url(${IMG('deck' + i, 300, 400)})">${t}</div>`).join('')}</div></div><div class="hint">hover the deck</div>`,
  c: `&{background:#0c0c0f}
      & .deck{position:relative;width:140px;height:190px}
      & .oc{position:absolute;inset:0;border-radius:16px;background-size:cover;background-position:center;box-shadow:0 10px 30px rgba(0,0,0,.5);display:flex;align-items:flex-end;padding:12px;color:#fff;font:700 15px var(--f);
        transition:transform .55s cubic-bezier(.34,1.4,.64,1),translate .3s cubic-bezier(.2,.8,.2,1)}
      & .oc:nth-child(1){transform:rotate(-6deg)} & .oc:nth-child(2){transform:rotate(-2deg)} & .oc:nth-child(3){transform:rotate(3deg)} & .oc:nth-child(4){transform:rotate(7deg)}
      & .deck:hover .oc:nth-child(1){transform:translateX(-225px) rotate(-10deg)} & .deck:hover .oc:nth-child(2){transform:translateX(-75px) rotate(-3deg)}
      & .deck:hover .oc:nth-child(3){transform:translateX(75px) rotate(3deg)} & .deck:hover .oc:nth-child(4){transform:translateX(225px) rotate(10deg)}
      & .deck:hover .oc:hover{translate:0 -14px}`,
},
{
  n: 'Sticky Cards',
  p: `Create stacking cards: each card is position: sticky with a slightly larger top offset than the previous (20px + i×12px), so they pile up as you scroll.
      As more cards stack on top, scale the earlier ones down (1 − 0.06 per card) and darken them, computed from the scroll position.`,
  h: `<div class="sc"><div class="stack">${[['#6366f1', 'Discover', 'Find what your users really need.'], ['#ec4899', 'Design', 'Shape it into something beautiful.'], ['#f59e0b', 'Develop', 'Build it fast and clean.'], ['#10b981', 'Deliver', 'Ship it and keep improving.']]
      .map(([c, t, d], i) => `<div class="scd" style="background:${c};top:${16 + i * 12}px"><span>0${i + 1}</span><div><b>${t}</b><p>${d}</p></div></div>`).join('')}</div></div><div class="hint">scroll inside</div>`,
  c: `& .stack{padding:16px 24px 180px}
      & .scd{position:sticky;height:200px;margin-bottom:40px;border-radius:20px;padding:22px;color:#fff;transform-origin:center top;box-shadow:0 -10px 30px rgba(0,0,0,.35);display:flex;flex-direction:column;justify-content:space-between}
      & span{font:700 14px var(--f);opacity:.75} & b{font:800 30px var(--f);letter-spacing:-.02em} & p{margin:4px 0 0;font:15px var(--f);opacity:.85}`,
  js(b, a) {
    const sc = a.$('.sc'), cs = a.$$('.scd'), orig = cs.map(c => c.offsetTop), tops = cs.map(c => parseFloat(c.style.top));
    a.scroll(sc, (p, st) => cs.forEach((c, i) => {
      let d = 0; for (let j = i + 1; j < cs.length; j++) d += clamp((st - (orig[j] - tops[j]) + 240) / 240, 0, 1);
      c.style.transform = `scale(${1 - d * .06})`; c.style.filter = `brightness(${1 - d * .15})`;
    }));
  },
},
{
  n: 'Expandable Cards',
  p: `Make an expanding image gallery: 5 panels side by side with display: flex; the active panel gets flex: 5 and the rest flex: 1 (0.6s cubic-bezier(.7,0,.2,1)).
      Hover or click a panel to activate it; its title fades up over a dark bottom gradient once it is open.`,
  h: `<div class="ex">${['Mountains', 'Lakes', 'Cities', 'Coast', 'Desert'].map((t, i) => `<div class="pa${i === 0 ? ' on' : ''}" style="background-image:url(${IMG('exp' + i, 600, 500)})"><b>${t}</b></div>`).join('')}</div>`,
  c: `&{background:#0c0c0f}
      & .ex{position:absolute;inset:16px;display:flex;gap:10px}
      & .pa{flex:1;border-radius:18px;background-size:cover;background-position:center;position:relative;overflow:hidden;cursor:pointer;transition:flex .6s cubic-bezier(.7,0,.2,1)}
      & .pa.on{flex:5}
      & .pa::after{content:"";position:absolute;inset:0;background:linear-gradient(transparent 50%,rgba(0,0,0,.7))}
      & .pa b{position:absolute;left:16px;bottom:14px;z-index:1;color:#fff;font:700 19px var(--f);opacity:0;transform:translateY(10px);transition:.4s .15s;white-space:nowrap}
      & .pa.on b{opacity:1;transform:none}`,
  js(b, a) { const ps = a.$$('.pa'); ps.forEach(p => { const on = () => ps.forEach(x => x.classList.toggle('on', x === p)); a.on(p, 'pointerenter', on); a.on(p, 'click', on); }); },
},
{
  n: 'Spotlight Cards',
  p: `Make a grid of dark cards where a purple spotlight follows the mouse across all of them: on pointermove over the grid, set --x/--y on every card relative to itself.
      A ::before layer draws a 1px glowing border (radial-gradient at --x/--y masked to the border with mask-composite: exclude) and an ::after layer adds a faint inner glow.`,
  h: `<div class="sg">${[['Fast', 'Loads in under a second.'], ['Secure', 'Encrypted end to end.'], ['Simple', 'No setup needed.'], ['Global', 'Served from 300 cities.'], ['Smart', 'Learns as you go.'], ['Open', 'Export anytime.']].map(([t, d]) => `<div class="sp"><b>${t}</b><span>${d}</span></div>`).join('')}</div>`,
  c: `&{background:#08080a}
      & .sg{position:absolute;inset:18px;display:grid;grid-template-columns:repeat(3,1fr);gap:12px}
      & .sp{position:relative;border-radius:16px;background:#111114;padding:18px;color:#fafafa;overflow:hidden}
      & .sp::before{content:"";position:absolute;inset:0;border-radius:inherit;padding:1px;pointer-events:none;
        background:radial-gradient(240px circle at var(--x,-999px) var(--y,-999px),rgba(168,85,247,.95),transparent 40%),#26262c;
        -webkit-mask:linear-gradient(#000 0 0) content-box,linear-gradient(#000 0 0);-webkit-mask-composite:xor;mask:linear-gradient(#000 0 0) content-box exclude,linear-gradient(#000 0 0)}
      & .sp::after{content:"";position:absolute;inset:0;background:radial-gradient(300px circle at var(--x,-999px) var(--y,-999px),rgba(168,85,247,.12),transparent 40%);pointer-events:none}
      & b{display:block;font:700 16px var(--f);margin-bottom:6px} & span{font:13px/1.5 var(--f);color:#a1a1aa}`,
  js(b, a) {
    const cs = a.$$('.sp');
    a.on(b, 'pointermove', e => cs.forEach(c => { const r = c.getBoundingClientRect(); c.style.setProperty('--x', e.clientX - r.left + 'px'); c.style.setProperty('--y', e.clientY - r.top + 'px'); }));
    a.on(b, 'pointerleave', () => cs.forEach(c => c.style.setProperty('--x', '-999px')));
  },
},
{
  n: 'Image Masking',
  p: `Show two image masks: (1) an image clipped with clip-path polygons that morph between a circle, flower, hexagon, square and triangle on click — generate every shape
      with the same number of points (40) so the transition animates smoothly; (2) a huge word filled with a photo using background-clip: text, slowly panning.`,
  h: `<div class="im"><div class="shp" style="background-image:url(${IMG('mask', 400, 400)})"></div><div class="txt" style="background-image:url(${IMG('masktext', 900, 400)})">MASK</div></div><div class="hint">click the image to change shape</div>`,
  c: `&{background:#0c0c0f}
      & .im{position:absolute;inset:0;display:flex;align-items:center;justify-content:center;gap:28px}
      & .shp{width:170px;height:170px;flex:none;background-size:cover;background-position:center;cursor:pointer;transition:clip-path .7s cubic-bezier(.7,0,.2,1)}
      & .txt{font:900 86px/1 var(--f);letter-spacing:-.04em;background-size:200% auto;background-position:0 50%;-webkit-background-clip:text;background-clip:text;color:transparent;animation:pan67 10s ease-in-out infinite alternate}
      @keyframes pan67{to{background-position:100% 50%}}`,
  js(b, a) { const s = a.$('.shp'); let i = 0; s.style.clipPath = MASK_SHAPES[0]; a.on(s, 'click', () => (s.style.clipPath = MASK_SHAPES[i = (i + 1) % MASK_SHAPES.length])); },
},
{
  n: 'Split-Screen Layout',
  p: `Build a split-screen hero: two halves side by side (display: flex), left a full-cover photo with white text, right a light panel with a headline and text.
      Hovering a half makes it grow (flex 1 → 1.8, 0.6s cubic-bezier(.7,0,.2,1)) while the other shrinks.`,
  h: `<div class="ss"><div class="h l"><h4>Explore</h4><p>Photos, places and stories from the road.</p></div><div class="h r"><h4>Create</h4><p>Tools that help you make something of your own.</p></div></div>`,
  c: `& .ss{position:absolute;inset:0;display:flex}
      & .h{flex:1;transition:flex .6s cubic-bezier(.7,0,.2,1);display:flex;flex-direction:column;justify-content:center;padding:28px;overflow:hidden;min-width:0}
      & .h:hover{flex:1.8}
      & .l{background:linear-gradient(transparent 40%,rgba(0,0,0,.6)),url(${IMG('split', 700, 600)}) center/cover;color:#fff;justify-content:flex-end}
      & .r{background:#fafaf9;color:#0c0a09}
      & h4{font:800 30px/1.05 var(--f);margin:0 0 8px;letter-spacing:-.02em;white-space:nowrap}
      & p{margin:0;font:14px/1.5 var(--f);opacity:.75;max-width:220px}`,
},
{
  n: 'Full-Bleed Image',
  p: `Lay out an article with a narrow centered text column and an image that breaks out to the full width: use a 3-column grid
      (1fr min(360px, 100% − 40px) 1fr), put every child in column 2, and give the full-bleed image grid-column: 1 / -1.`,
  h: `<div class="sc"><div class="art"><h4>The full-bleed layout</h4><p>Text stays in a comfortable, narrow column so it is easy to read.</p>
      <img class="bleed" src="${IMG('bleed', 1200, 500)}" alt=""><p>But images are allowed to break out and use the whole width of the screen, which makes them feel big and immersive.</p>
      <p>One CSS grid does all the work — no negative margins or wrappers needed.</p><p>Scroll back up and look at the image again.</p></div></div>`,
  c: `&{background:#0c0c0f}
      & .art{display:grid;grid-template-columns:1fr min(360px,100% - 40px) 1fr;padding:28px 0 40px;color:#a1a1aa;font:15px/1.7 var(--f)}
      & .art>*{grid-column:2}
      & .bleed{grid-column:1/-1;width:100%;height:220px;object-fit:cover;display:block;margin:18px 0}
      & h4{color:#fafafa;font:800 26px var(--f);margin:0 0 8px;letter-spacing:-.02em} & p{margin:0 0 12px}`,
},
{
  n: 'Floating UI Panel',
  p: `Make a draggable floating panel (like a design tool inspector): glass background (rgba(24,24,27,.72) + backdrop-filter blur(18px)), 16px radius, big shadow.
      Drag it by its header with pointer events, clamped inside the container. It holds range sliders (radius, hue, rotation) that live-update a shape via CSS variables.`,
  h: `<div class="stage"><div class="obj"></div></div><div class="fp"><div class="hd"><span>Inspector</span><i>⠿</i></div>
      <label>Radius<input type="range" min="0" max="50" value="20" data-k="r"></label><label>Hue<input type="range" min="0" max="360" value="260" data-k="h"></label>
      <label>Rotate<input type="range" min="0" max="180" value="0" data-k="rot"></label></div>`,
  c: `&{background-color:#0c0c0f;background-image:radial-gradient(#27272a 1px,transparent 1px);background-size:18px 18px}
      & .stage{position:absolute;inset:0;display:grid;place-items:center;padding-left:160px}
      & .obj{width:110px;height:110px;border-radius:calc(var(--r,20) * 1%);background:hsl(var(--h,260) 85% 62%);transform:rotate(calc(var(--rot,0) * 1deg));box-shadow:0 20px 50px -10px hsl(var(--h,260) 85% 50% / .6)}
      & .fp{position:absolute;left:20px;top:20px;width:200px;padding:0 14px 14px;border-radius:16px;background:rgba(24,24,27,.72);backdrop-filter:blur(18px);-webkit-backdrop-filter:blur(18px);
        border:1px solid rgba(255,255,255,.08);box-shadow:0 20px 40px rgba(0,0,0,.45);color:#e4e4e7;font:500 12px var(--f);z-index:2}
      & .hd{display:flex;justify-content:space-between;padding:12px 0 6px;cursor:grab;font-weight:600;font-size:13px;touch-action:none}
      & .hd i{font-style:normal;color:#71717a}
      & .fp.drag{box-shadow:0 30px 60px rgba(0,0,0,.6)} & .fp.drag .hd{cursor:grabbing}
      & label{display:block;margin-top:8px;color:#a1a1aa} & input{width:100%;accent-color:#a78bfa}`,
  js(b, a) {
    const fp = a.$('.fp'), hd = a.$('.hd'); let ox = 0, oy = 0, drag = false;
    a.$$('input').forEach(i => a.on(i, 'input', () => b.style.setProperty('--' + i.dataset.k, i.value)));
    a.on(hd, 'pointerdown', e => { drag = true; ox = e.clientX - fp.offsetLeft; oy = e.clientY - fp.offsetTop; hd.setPointerCapture(e.pointerId); fp.classList.add('drag'); });
    a.on(hd, 'pointermove', e => { if (!drag) return; fp.style.left = clamp(e.clientX - ox, 0, b.clientWidth - fp.offsetWidth) + 'px'; fp.style.top = clamp(e.clientY - oy, 0, b.clientHeight - fp.offsetHeight) + 'px'; });
    a.on(hd, 'pointerup', () => { drag = false; fp.classList.remove('drag'); });
  },
},
]);
