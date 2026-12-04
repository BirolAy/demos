const ARTICLE = [
  'Good websites feel calm. The reader always knows where they are, what they can do next, and how much is left.',
  'A progress bar is a tiny promise: this page has an end, and you are getting closer to it. It costs almost nothing to add.',
  'Read on and watch the bar at the top fill up. The ring in the corner shows the same progress as a number.',
  'The trick is simple: divide how far you have scrolled by how far you can scroll, and use that number from 0 to 1 to scale a bar.',
  'Use transform: scaleX instead of width so the browser does not have to recalculate layout on every scroll event.',
  'Keep it thin, give it a color that matches your brand, and stick it to the top of the page. That is all.',
];

section('scroll', 'Scroll Effects & Animations', 'Scroll', [
{
  n: 'Scroll Reveal',
  p: `Reveal elements as they scroll into view using IntersectionObserver (threshold .25): each element starts hidden with a variant set by a data attribute —
      fade, slide up 40px, slide from left/right 60px, scale from .85, or blur 12px — and transitions to normal over 0.7s cubic-bezier(.2,.8,.2,1) when visible.
      Remove the class when it leaves so it replays.`,
  h: `<div class="sc"><div class="pad"><p class="lead">Scroll down inside ↓</p>
      ${[['fade', 'Fade in'], ['up', 'Slide up'], ['left', 'Slide from left'], ['right', 'Slide from right'], ['scale', 'Scale in'], ['blur', 'Blur in']].map(([r, t]) => `<div class="it" data-r="${r}">${t}</div>`).join('')}</div></div>`,
  c: `& .pad{padding:20px 30px 120px;display:flex;flex-direction:column;gap:60px}
      & .lead{height:200px;margin:0;display:grid;place-items:center;color:#71717a;font:500 15px var(--f)}
      & .it{padding:26px;border-radius:16px;background:#18181b;border:1px solid #27272a;font:600 20px var(--f);color:#fafafa;opacity:0;
        transition:opacity .7s ease,transform .7s cubic-bezier(.2,.8,.2,1),filter .7s}
      & [data-r=up]{transform:translateY(40px)} & [data-r=left]{transform:translateX(-60px)} & [data-r=right]{transform:translateX(60px)}
      & [data-r=scale]{transform:scale(.85)} & [data-r=blur]{filter:blur(12px)}
      & .it.in{opacity:1;transform:none;filter:none}`,
  js(b, a) { const io = a.io(a.$('.sc'), (el, on) => el.classList.toggle('in', on), { threshold: .25 }); a.$$('.it').forEach(e => io.observe(e)); },
},
{
  n: 'Stagger Animation',
  p: `Animate a grid of 24 tiles in one after another: each tile starts at opacity 0, translateY(16px) scale(.6) and springs in (0.5s cubic-bezier(.34,1.56,.64,1)).
      Set a --i variable per tile (row + column, so it ripples diagonally) and use animation-delay: calc(var(--i) * 35ms). Trigger it when the grid enters the viewport.`,
  h: `<div class="center"><div class="grid">${'<i></i>'.repeat(24)}</div></div>`,
  c: `&{background:#0c0c0f}
      & .grid{display:grid;grid-template-columns:repeat(8,38px);gap:10px}
      & i{width:38px;height:38px;border-radius:10px;background:linear-gradient(135deg,#6366f1,#ec4899);opacity:0;transform:translateY(16px) scale(.6)}
      & .go i{animation:stg .5s cubic-bezier(.34,1.56,.64,1) forwards;animation-delay:calc(var(--i) * 45ms)}
      @keyframes stg{to{opacity:1;transform:none}}`,
  js(b, a) { const g = a.$('.grid'); a.$$('i').forEach((t, k) => t.style.setProperty('--i', (k % 8) + Math.floor(k / 8))); a.onView(() => g.classList.add('go')); },
},
{
  n: 'Parallax Scrolling',
  p: `Build a layered parallax scene: sky, sun, far mountains, a title and near mountains (CSS clip-path polygons), each translated on scroll by scrollY × its own speed
      (1, .85, .6, .45, .3) so far layers move slower. Below it, an image inside a frame that also shifts inside its frame as you scroll (image parallax). Use transforms only.`,
  h: `<div class="sc"><div class="world">
      <div class="ly sky" data-s="1"></div><div class="ly sun" data-s=".85"></div><div class="ly m1" data-s=".6"></div>
      <div class="ly ttl" data-s=".45">Parallax</div><div class="ly m2" data-s=".3"></div>
      <div class="ground"><div class="frame"><img src="${IMG('parallax', 800, 600)}" alt=""></div><p>Every layer moves at its own speed. The photo also slides inside its frame.</p><p>Keep scrolling…</p></div>
      </div></div><div class="hint">scroll inside</div>`,
  c: `& .world{position:relative;height:1000px;overflow:hidden}
      & .ly{position:absolute;left:0;right:0;will-change:transform}
      & .sky{top:0;height:300px;background:linear-gradient(#1e1b4b,#7c3aed 60%,#f472b6)}
      & .sun{top:70px;left:50%;right:auto;width:90px;height:90px;margin-left:-45px;border-radius:50%;background:#fde68a;box-shadow:0 0 60px #fbbf24}
      & .m1{top:150px;height:200px;background:#4c1d95;clip-path:polygon(0 60%,15% 25%,30% 55%,48% 10%,65% 50%,80% 20%,100% 55%,100% 100%,0 100%)}
      & .ttl{top:80px;text-align:center;font:900 54px var(--f);color:#fff;letter-spacing:-.03em;text-shadow:0 6px 30px rgba(0,0,0,.3)}
      & .m2{top:210px;height:200px;background:#1e1b4b;clip-path:polygon(0 50%,20% 20%,38% 60%,58% 30%,78% 65%,100% 35%,100% 100%,0 100%)}
      & .ground{position:absolute;top:390px;left:0;right:0;bottom:0;background:#1e1b4b;padding:24px 30px;color:#c4b5fd;font:15px/1.6 var(--f)}
      & .frame{height:200px;border-radius:14px;overflow:hidden;position:relative}
      & .frame img{position:absolute;left:0;top:-25%;width:100%;height:150%;object-fit:cover;will-change:transform}`,
  js(b, a) {
    const sc = a.$('.sc'), ly = a.$$('.ly'), fr = a.$('.frame'), img = a.$('.frame img');
    a.scroll(sc, (p, st) => {
      ly.forEach(l => (l.style.transform = `translateY(${st * l.dataset.s}px)`));
      const off = fr.offsetTop + fr.offsetHeight / 2 - (st + sc.clientHeight / 2);
      img.style.transform = `translateY(${off * -.2}px)`;
    });
  },
},
{
  n: 'Horizontal Scroll',
  p: `Turn vertical scrolling into horizontal movement: a tall wrapper (about 4× the viewport) contains a sticky full-height section; inside it a row of panels is
      translated with translateX(-progress × (rowWidth − viewportWidth)) where progress is how far you scrolled through the wrapper (0–1).`,
  h: `<div class="sc"><div class="tall"><div class="stk"><div class="strip">
      ${[['#6366f1', '#a855f7', '01 Idea'], ['#ec4899', '#f97316', '02 Sketch'], ['#14b8a6', '#22d3ee', '03 Design'], ['#f59e0b', '#ef4444', '04 Build'], ['#22c55e', '#0ea5e9', '05 Launch']]
        .map(([x, y, t]) => `<div class="pn" style="background:linear-gradient(135deg,${x},${y})">${t}</div>`).join('')}</div></div></div></div><div class="hint">scroll inside</div>`,
  c: `& .tall{height:1200px}
      & .stk{position:sticky;top:0;height:298px;overflow:hidden;display:flex;align-items:center}
      & .strip{display:flex;gap:20px;padding:0 30px;width:max-content;will-change:transform}
      & .pn{flex:none;width:230px;height:200px;border-radius:18px;display:flex;align-items:flex-end;padding:18px;font:700 22px var(--f);color:#fff}`,
  js(b, a) { const s = a.$('.strip'); a.scroll(a.$('.sc'), p => (s.style.transform = `translateX(${-p * Math.max(0, s.offsetWidth - b.clientWidth)}px)`)); },
},
{
  n: 'Scroll Progress Bar',
  p: `Add a reading progress bar: a 4px gradient bar (#22d3ee → #a855f7) fixed at the top whose transform: scaleX(progress) follows how far the page is scrolled
      (scrollTop / (scrollHeight − clientHeight)), plus a small circular SVG ring in the corner using stroke-dashoffset to show the same percentage.`,
  h: `<div class="bar"></div><div class="sc"><article><h4>Why progress bars work</h4>${ARTICLE.map(t => `<p>${t}</p>`).join('')}${ARTICLE.slice(0, 3).map(t => `<p>${t}</p>`).join('')}</article></div>
      <div class="rg"><svg viewBox="0 0 36 36"><circle cx="18" cy="18" r="16"/><circle class="p" cx="18" cy="18" r="16"/></svg><span>0%</span></div>`,
  c: `& .bar{position:absolute;top:0;left:0;height:4px;width:100%;background:linear-gradient(90deg,#22d3ee,#a855f7);transform-origin:left;transform:scaleX(0);z-index:5}
      & article{padding:30px 34px 40px;color:#a1a1aa;font:15px/1.75 var(--f)}
      & article h4{color:#fafafa;font:700 22px var(--f);margin:0 0 12px}
      & .rg{position:absolute;right:16px;bottom:16px;width:48px;height:48px;z-index:5;display:grid;place-items:center;border-radius:50%;background:rgba(12,12,15,.85)}
      & .rg svg{position:absolute;inset:0;transform:rotate(-90deg)}
      & circle{fill:none;stroke:#27272a;stroke-width:3} & circle.p{stroke:#a855f7;stroke-linecap:round;stroke-dasharray:100.5;stroke-dashoffset:100.5}
      & .rg span{font:700 11px var(--f);color:#fafafa}`,
  js(b, a) {
    const bar = a.$('.bar'), ring = a.$('circle.p'), pct = a.$('.rg span');
    a.scroll(a.$('.sc'), p => { bar.style.transform = `scaleX(${p})`; ring.style.strokeDashoffset = 100.5 * (1 - p); pct.textContent = Math.round(p * 100) + '%'; });
  },
},
{
  n: 'Pinning Animation',
  p: `Pin a section while the user scrolls through it: a tall wrapper with a position: sticky child. Use scroll progress (0–1) through the wrapper to drive an animation:
      a shape rotates 360deg, goes from a rounded square to a circle and shifts hue, while three step labels ("01 Plan", "02 Build", "03 Launch") swap in, and a progress line fills.`,
  h: `<div class="sc"><div class="tall"><div class="stk"><div class="shape"></div>
      <div class="steps"><div class="st">01 · Plan</div><div class="st">02 · Build</div><div class="st">03 · Launch</div></div>
      <div class="pb"><i></i></div></div></div></div><div class="hint">scroll inside</div>`,
  c: `& .tall{height:1100px}
      & .stk{position:sticky;top:0;height:298px;display:flex;align-items:center;justify-content:center;gap:50px}
      & .shape{width:110px;height:110px;background:hsl(var(--h,260) 80% 60%);border-radius:var(--br,12%);transform:rotate(var(--rot,0deg)) scale(var(--s,1));box-shadow:0 20px 50px -10px hsl(var(--h,260) 80% 50% / .6)}
      & .steps{position:relative;width:170px;height:40px}
      & .st{position:absolute;inset:0;font:700 24px var(--f);color:#fafafa;opacity:0;transform:translateY(20px);transition:.4s cubic-bezier(.2,.8,.2,1)}
      & .st.on{opacity:1;transform:none}
      & .pb{position:absolute;left:30px;right:30px;bottom:44px;height:3px;background:#27272a;border-radius:3px}
      & .pb i{display:block;height:100%;background:#fafafa;width:var(--p,0%);border-radius:3px}`,
  js(b, a) {
    const st = a.$$('.st');
    a.scroll(a.$('.sc'), p => {
      b.style.setProperty('--rot', p * 360 + 'deg'); b.style.setProperty('--br', 12 + p * 38 + '%'); b.style.setProperty('--h', 260 - p * 200);
      b.style.setProperty('--s', 1 + Math.sin(p * Math.PI) * .2); b.style.setProperty('--p', p * 100 + '%');
      const k = Math.min(2, Math.floor(p * 3)); st.forEach((s, i) => s.classList.toggle('on', i === k));
    });
  },
},
{
  n: 'Scroll Zoom',
  p: `Make an image that zooms as you scroll: inside a tall wrapper, a sticky full-height frame holds an image that scales from .5 to 1 and whose border-radius goes
      from 28px to 0 as scroll progress goes 0 → 1; a headline fades in near the end. Drive it with CSS variables set from the scroll progress.`,
  h: `<div class="sc"><div class="tall"><div class="stk"><div class="zm"><img src="${IMG('zoom', 1000, 600)}" alt=""><h4>Welcome in.</h4></div></div></div></div><div class="hint">scroll inside</div>`,
  c: `& .tall{height:900px}
      & .stk{position:sticky;top:0;height:298px;display:grid;place-items:center;overflow:hidden}
      & .zm{position:relative;width:100%;height:100%;transform:scale(var(--s,.5));border-radius:var(--r,28px);overflow:hidden}
      & img{width:100%;height:100%;object-fit:cover;display:block}
      & h4{position:absolute;inset:auto 0 40px;text-align:center;margin:0;font:800 34px var(--f);color:#fff;letter-spacing:-.02em;text-shadow:0 4px 20px rgba(0,0,0,.5);opacity:var(--o,0)}`,
  js(b, a) {
    a.scroll(a.$('.sc'), p => {
      const e = Math.min(1, p * 1.25);
      b.style.setProperty('--s', .5 + e * .5); b.style.setProperty('--r', 28 * (1 - e) + 'px'); b.style.setProperty('--o', clamp((p - .7) / .25, 0, 1));
    });
  },
},
{
  n: 'Text Mask Reveal',
  p: `Reveal headlines line by line: wrap each line in a span with overflow: hidden, and put the text in an inner span starting at translateY(105%).
      When the headline enters the viewport (IntersectionObserver), slide each inner span to 0 with 0.9s cubic-bezier(.7,0,.2,1) and an 80ms stagger per line.`,
  h: `<div class="sc"><div class="pad"><p class="lead">Scroll down inside ↓</p>
      <h4 class="mk"><span><span>Every line</span></span><span><span>rises from</span></span><span><span>behind a mask.</span></span></h4>
      <h4 class="mk"><span><span>Clean.</span></span><span><span>Calm.</span></span><span><span>Clever.</span></span></h4></div></div>`,
  c: `& .pad{padding:20px 30px 40px}
      & .lead{height:220px;display:grid;place-items:center;color:#71717a;margin:0;font:500 15px var(--f)}
      & .mk{margin:0 0 160px;font:800 42px/1.05 var(--f);color:#fafafa;letter-spacing:-.03em}
      & .mk>span{display:block;overflow:hidden;padding-bottom:4px}
      & .mk>span>span{display:block;transform:translateY(105%);transition:transform .9s cubic-bezier(.7,0,.2,1)}
      & .mk.in>span>span{transform:none}
      & .mk>span:nth-child(2)>span{transition-delay:.08s} & .mk>span:nth-child(3)>span{transition-delay:.16s}`,
  js(b, a) { const io = a.io(a.$('.sc'), (el, on) => el.classList.toggle('in', on), { threshold: .4 }); a.$$('.mk').forEach(e => io.observe(e)); },
},
{
  n: 'Kinetic Typography',
  p: `Make huge repeated words that move with the scroll: three rows of oversized text in a sticky section, rows 1 and 3 slide left and row 2 slides right as you scroll
      (translateX = scroll × factor). Add skewX based on scroll velocity (eased back to 0) so fast scrolling makes the type lean. Middle row is outlined with -webkit-text-stroke.`,
  h: `<div class="sc"><div class="tall"><div class="stk">
      <div class="kr r1">${'MOVE ✦ '.repeat(8)}</div><div class="kr r2">${'SHAPE ✦ '.repeat(8)}</div><div class="kr r3">${'SPEED ✦ '.repeat(8)}</div>
      </div></div></div><div class="hint">scroll inside</div>`,
  c: `& .tall{height:1400px}
      & .stk{position:sticky;top:0;height:298px;display:flex;flex-direction:column;justify-content:center;overflow:hidden;gap:4px}
      & .kr{white-space:nowrap;font:900 64px/1 var(--f);letter-spacing:-.03em;color:#fafafa;will-change:transform}
      & .r2{color:transparent;-webkit-text-stroke:1.5px #a78bfa}`,
  js(b, a) {
    const sc = a.$('.sc'), [r1, r2, r3] = a.$$('.kr'); let last = 0, sk = 0;
    a.raf(() => {
      const st = sc.scrollTop; sk = lerp(sk, clamp((st - last) * .8, -20, 20), .15); last = st;
      r1.style.transform = `translateX(${-st * .7 - 40}px) skewX(${sk}deg)`;
      r2.style.transform = `translateX(${st * .7 - 700}px) skewX(${-sk}deg)`;
      r3.style.transform = `translateX(${-st * .7 - 260}px) skewX(${sk}deg)`;
    });
  },
},
{
  n: 'Word-by-Word Reveal',
  p: `Split a paragraph into word spans, all at opacity .15, in a sticky section. As you scroll through a tall wrapper, light up words one by one (opacity 1)
      based on scroll progress: word i is on when i < progress × wordCount. Large bold text, short opacity transition.`,
  h: `<div class="sc"><div class="tall"><div class="stk"><p class="ww"></p></div></div></div><div class="hint">scroll inside</div>`,
  c: `& .tall{height:1000px}
      & .stk{position:sticky;top:0;height:298px;display:grid;place-items:center;padding:0 36px}
      & .ww{font:700 26px/1.35 var(--f);letter-spacing:-.01em;margin:0;color:#fafafa}
      & .ww span{opacity:.15;transition:opacity .2s} & .ww span.on{opacity:1}`,
  js(b, a) {
    const p = a.$('.ww'), txt = 'Good design is invisible until it is missing. Every word here lights up as you scroll, one at a time, like someone reading along with you.';
    p.innerHTML = txt.split(' ').map(w => `<span>${w}</span> `).join('');
    const ws = a.$$('.ww span');
    a.scroll(a.$('.sc'), pr => { const n = Math.floor(pr * 1.08 * ws.length); ws.forEach((w, i) => w.classList.toggle('on', i < n)); });
  },
},
{
  n: 'Number Count-Up',
  p: `Animate statistics counting up from 0 when they scroll into view: each number has data-to (target), optional decimals and suffix. Use requestAnimationFrame
      over 1.6s with an ease-out-expo curve, format with toLocaleString, and tabular-nums so the width does not jump.`,
  h: `<div class="center"><div class="stats">
      <div><b data-to="12500" data-suf="+">0</b><span>Happy clients</span></div>
      <div><b data-to="98" data-suf="%">0</b><span>Satisfaction</span></div>
      <div><b data-to="4.9" data-dec="1" data-suf="★">0</b><span>Avg rating</span></div></div></div>`,
  c: `&{background:#0c0c0f}
      & .stats{display:flex;gap:40px;text-align:center;flex-wrap:wrap;justify-content:center}
      & b{display:block;font:800 42px var(--f);color:#fafafa;font-variant-numeric:tabular-nums;letter-spacing:-.02em}
      & span{font:500 13px var(--f);color:#71717a}`,
  js(b, a) {
    const els = a.$$('b'); let t0 = null;
    const draw = k => els.forEach(e => { const d = +(e.dataset.dec || 0); e.textContent = (e.dataset.to * k).toLocaleString('en-US', { minimumFractionDigits: d, maximumFractionDigits: d }) + (e.dataset.suf || ''); });
    draw(0);
    a.onView(() => { t0 = performance.now(); });
    a.raf(() => { if (t0 === null) return; const k = Math.min(1, (performance.now() - t0) / 1600); draw(k === 1 ? 1 : 1 - Math.pow(2, -10 * k)); });
  },
},
{
  n: 'Infinite Marquee',
  p: `Create an infinite scrolling marquee: duplicate the list of items once inside a track with width: max-content, animate translateX(0 → -50%) linearly
      so it loops seamlessly. Two rows going opposite directions at different speeds, pause on hover, and fade the left/right edges with a gradient mask.`,
  h: `<div class="mq">${[0, 1].map(r => `<div class="ln${r ? ' rev' : ''}"><div class="trk">${[0, 1].map(() => (r ? ['Figma', 'Webflow', 'Framer', 'Three.js', 'GSAP', 'Lenis', 'Vite'] : ['Design', 'Motion', 'Branding', 'Websites', 'Prototypes', 'UI kits', 'Icons']).map(w => `<span>${w}</span>`).join('')).join('')}</div></div>`).join('')}</div>`,
  c: `&{background:#0a0a0c}
      & .mq{display:flex;flex-direction:column;justify-content:center;gap:18px;height:100%;
        -webkit-mask-image:linear-gradient(90deg,transparent,#000 12%,#000 88%,transparent);mask-image:linear-gradient(90deg,transparent,#000 12%,#000 88%,transparent)}
      & .ln{overflow:hidden}
      & .trk{display:flex;width:max-content;animation:mq1 22s linear infinite}
      & .rev .trk{animation-direction:reverse;animation-duration:28s}
      & .ln:hover .trk{animation-play-state:paused}
      & .trk span{margin-right:14px;padding:12px 22px;border-radius:999px;border:1px solid #27272a;background:#141418;color:#d4d4d8;font:600 15px var(--f);white-space:nowrap}
      @keyframes mq1{to{transform:translateX(-50%)}}`,
},
{
  n: 'Page Transition',
  p: `Make page transitions for a small site: clicking a nav link slides a full-screen panel up to cover the page (450ms, cubic-bezier(.7,0,.3,1)), swaps the content
      and background color while hidden, then slides the panel away upward; the new heading and text fade-slide in. Use the Web Animations API and block clicks while animating.`,
  h: `<div class="pt"><nav><button data-p="0" class="on">Home</button><button data-p="1">Work</button><button data-p="2">Contact</button></nav><div class="pg"><h4></h4><p></p></div><div class="wipe"></div></div>`,
  c: `& .pt{position:absolute;inset:0;background:var(--bg2,#0f172a)}
      & nav{display:flex;gap:6px;padding:14px 18px;position:relative;z-index:3}
      & nav button{border:0;background:none;color:rgba(255,255,255,.65);font:600 14px var(--f);padding:8px 12px;border-radius:8px;transition:background .2s,color .2s}
      & nav button.on{color:#fff;background:rgba(255,255,255,.14)}
      & .pg{padding:34px 30px;color:#fff}
      & .pg h4{font:800 46px var(--f);margin:0 0 8px;letter-spacing:-.03em}
      & .pg p{margin:0;color:rgba(255,255,255,.75);font:15px var(--f);max-width:360px}
      & .pg.enter h4,& .pg.enter p{animation:pin1 .6s cubic-bezier(.2,.8,.2,1) both}
      & .pg.enter p{animation-delay:.08s}
      & .wipe{position:absolute;inset:0;background:#fafafa;transform:translateY(100%);z-index:5;pointer-events:none}
      @keyframes pin1{from{opacity:0;transform:translateY(24px)}}`,
  js(b, a) {
    const P = [['Home', 'A tiny site to show page transitions.', '#0f172a'], ['Work', 'Selected projects, all made with love.', '#7c2d12'], ['Contact', 'Say hi — we reply within a day.', '#14532d']];
    const pt = a.$('.pt'), pg = a.$('.pg'), wipe = a.$('.wipe'), btns = a.$$('nav button'); let busy = false;
    const show = i => {
      pg.querySelector('h4').textContent = P[i][0]; pg.querySelector('p').textContent = P[i][1]; pt.style.setProperty('--bg2', P[i][2]);
      btns.forEach((x, k) => x.classList.toggle('on', k === i));
      pg.classList.remove('enter'); void pg.offsetWidth; pg.classList.add('enter');
    };
    show(0);
    const ease = { duration: 450, easing: 'cubic-bezier(.7,0,.3,1)', fill: 'forwards' };
    btns.forEach((x, i) => a.on(x, 'click', async () => {
      if (busy || x.classList.contains('on')) return; busy = true;
      await wipe.animate([{ transform: 'translateY(100%)' }, { transform: 'translateY(0)' }], ease).finished;
      if (!a.alive()) return; show(i);
      await wipe.animate([{ transform: 'translateY(0)' }, { transform: 'translateY(-100%)' }], ease).finished;
      busy = false;
    }));
  },
},
{
  n: 'Smooth Scrolling',
  p: `Implement smooth (inertia) scrolling like Lenis: intercept wheel events (passive: false, preventDefault), add deltaY to a target value clamped to the scroll range,
      and every frame move the current value toward the target with lerp(current, target, .08), applying it as translateY on the content. Add a toggle to compare with instant scrolling.`,
  h: `<div class="vp"><div class="ct">${Array.from({ length: 12 }, (_, i) => `<div style="background:linear-gradient(135deg,hsl(${i * 28} 70% 55%),hsl(${i * 28 + 40} 70% 45%))">Section ${i + 1}</div>`).join('')}</div></div>
      <button class="tg">Smooth: ON</button><div class="hint">use the mouse wheel inside</div>`,
  c: `& .vp{position:absolute;inset:0;overflow:hidden}
      & .ct{padding:20px 30px;will-change:transform}
      & .ct div{height:90px;margin-bottom:14px;border-radius:14px;display:flex;align-items:center;padding:0 22px;font:700 20px var(--f);color:#fff}
      & .tg{position:absolute;top:12px;right:12px;z-index:3;padding:8px 14px;border-radius:999px;border:1px solid #3f3f46;background:rgba(24,24,27,.85);color:#fafafa;font:600 13px var(--f);transition:transform .15s}
      & .tg:active{transform:scale(.95)}`,
  js(b, a) {
    const vp = a.$('.vp'), ct = a.$('.ct'), tg = a.$('.tg'); let cur = 0, tgt = 0, smooth = true;
    a.on(vp, 'wheel', e => { e.preventDefault(); tgt = clamp(tgt + e.deltaY, 0, ct.offsetHeight - vp.clientHeight); }, { passive: false });
    a.on(tg, 'click', () => { smooth = !smooth; tg.textContent = 'Smooth: ' + (smooth ? 'ON' : 'OFF'); });
    a.raf(() => { cur = smooth ? lerp(cur, tgt, .08) : tgt; ct.style.transform = `translateY(${-cur}px)`; });
  },
},
]);
