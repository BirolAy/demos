section('text', 'Text, Typography & Image Effects', 'Text & Images', [
{
  n: 'Gradient Text',
  p: `Make a headline filled with an animated gradient: background: linear-gradient(90deg, #f472b6, #a78bfa, #38bdf8, #34d399, #f472b6); background-size: 200% auto;
      -webkit-background-clip: text; color: transparent; and animate background-position to 200% (4s linear infinite) so the colors flow through the letters.`,
  h: `<div class="center"><h4 class="gt">Make it shine</h4></div>`,
  c: `&{background:#0a0a0c}
      & .gt{margin:0;font:900 58px/1.1 var(--f);letter-spacing:-.04em;background:linear-gradient(90deg,#f472b6,#a78bfa,#38bdf8,#34d399,#f472b6);background-size:200% auto;
        -webkit-background-clip:text;background-clip:text;color:transparent;animation:gt1 4s linear infinite}
      @keyframes gt1{to{background-position:200% center}}`,
},
{
  n: 'Outline Typography',
  p: `Create big outlined text with -webkit-text-stroke: 1.5px and transparent fill. On hover, a solid fill sweeps in from left to right (a background-clip: text
      gradient whose background-size goes from 0% to 100%). Stack three lines, the middle one solid purple for contrast.`,
  h: `<div class="ot"><div class="ln">OUTLINE</div><div class="ln f">OUTLINE</div><div class="ln">OUTLINE</div></div><div class="hint">hover the outlined words</div>`,
  c: `&{background:#0a0a0c}
      & .ot{height:100%;display:flex;flex-direction:column;justify-content:center;align-items:center;gap:2px}
      & .ln{font:900 62px/1 var(--f);letter-spacing:-.03em;color:transparent;-webkit-text-stroke:1.5px #e4e4e7;cursor:default;
        background:linear-gradient(#fafafa,#fafafa) left/0% 100% no-repeat;-webkit-background-clip:text;background-clip:text;transition:background-size .6s cubic-bezier(.7,0,.2,1)}
      & .ln:hover{background-size:100% 100%}
      & .f{-webkit-text-stroke:0;background:none;color:#a78bfa}`,
},
{
  n: 'Variable Typography',
  p: `Use a variable font (Inter, wght 100–900) where each letter's weight reacts to the cursor: split the word into spans and, every frame, set
      font-variation-settings 'wght' from 900 (cursor on top) down to 100 (250px away), eased with lerp so it flows like a wave.`,
  h: `<div class="center"><h4 class="vt">VARIABLE</h4></div><div class="hint">move across the letters</div>`,
  c: `&{background:#0a0a0c}
      & .vt{margin:0;font:100 66px/1 var(--f);letter-spacing:-.01em;color:#fafafa;display:flex}
      & .vt span{display:inline-block;font-variation-settings:'wght' 100}`,
  js(b, a) {
    const h = a.$('.vt'); h.innerHTML = [...h.textContent].map(c => `<span>${c}</span>`).join('');
    const ss = a.$$('.vt span'), w = ss.map(() => 100), m = a.mouse();
    a.raf(t => {
      const B = b.getBoundingClientRect();
      ss.forEach((s, i) => {
        const r = s.getBoundingClientRect(), cx = r.left - B.left + r.width / 2, cy = r.top - B.top + r.height / 2;
        const d = m.in ? Math.hypot(m.x - cx, m.y - cy) : 1e3;
        const target = m.in ? 900 - Math.min(d, 250) / 250 * 800 : 400 + Math.sin(t * 2 - i * .6) * 300;
        w[i] = lerp(w[i], target, .15); s.style.fontVariationSettings = `'wght' ${w[i].toFixed(0)}`;
      });
    });
  },
},
{
  n: 'Split Text Animation',
  p: `Split a heading into individual letter spans. Each letter starts invisible at a random offset (translate ±60px, rotate ±90deg, scale .4) and animates
      to its place (0.8s cubic-bezier(.2,.8,.2,1)) with a 35ms stagger per letter. Trigger when it scrolls into view; keep spaces as non-breaking.`,
  h: `<div class="center"><h4 class="st">Split every letter</h4></div>`,
  c: `&{background:#0a0a0c}
      & .st{margin:0;font:800 46px var(--f);letter-spacing:-.03em;color:#fafafa}
      & .st span{display:inline-block;opacity:0;transform:translate(var(--tx),var(--ty)) rotate(var(--r)) scale(.4)}
      & .go span{animation:sp84 .8s cubic-bezier(.2,.8,.2,1) forwards;animation-delay:calc(var(--i) * 35ms)}
      @keyframes sp84{to{opacity:1;transform:none}}`,
  js(b, a) {
    const h = a.$('.st'), R = n => (Math.random() * 2 - 1) * n;
    h.innerHTML = [...h.textContent].map((c, i) => `<span style="--i:${i};--tx:${R(60)}px;--ty:${R(60)}px;--r:${R(90)}deg">${c === ' ' ? '&nbsp;' : c}</span>`).join('');
    a.onView(() => h.classList.add('go'));
  },
},
{
  n: 'Text Scramble',
  p: `Make text that scrambles between phrases like a decoder: for each character pick a random start and end frame; before start show the old character,
      between start and end show random glyphs (!<>-_/[]{}=+*^?#) that change now and then, after end show the new character. Cycle through phrases every ~1.6s.`,
  h: `<div class="center"><div class="tx"></div></div>`,
  c: `&{background:#0a0a0c}
      & .tx{font:700 34px ui-monospace,Consolas,monospace;color:#fafafa;white-space:pre}
      & .dud{color:#6b7280}`,
  js(b, a) {
    const el = a.$('.tx'), chars = '!<>-_\\/[]{}=+*^?#', phrases = ['Hello, world', 'Design with intent', 'Scramble the text', 'Make it memorable'];
    let queue = [], frame = 0, idx = 0, waitUntil = 0;
    const setText = nt => {
      const old = el.textContent, L = Math.max(old.length, nt.length); queue = [];
      for (let i = 0; i < L; i++) { const s = Math.floor(Math.random() * 30), e = s + Math.floor(Math.random() * 30); queue.push({ from: old[i] || '', to: nt[i] || '', s, e, ch: '' }); }
      frame = 0;
    };
    setText(phrases[0]);
    a.raf(() => {
      if (!queue.length) { if (performance.now() > waitUntil) { idx = (idx + 1) % phrases.length; setText(phrases[idx]); } return; }
      let out = '', done = 0;
      for (const q of queue) {
        if (frame >= q.e) { done++; out += esc(q.to); }
        else if (frame >= q.s) { if (!q.ch || Math.random() < .28) q.ch = chars[Math.floor(Math.random() * chars.length)]; out += `<span class="dud">${esc(q.ch)}</span>`; }
        else out += esc(q.from);
      }
      el.innerHTML = out; frame++;
      if (done === queue.length) { queue = []; waitUntil = performance.now() + 1600; }
    });
  },
},
{
  n: 'Typewriter Effect',
  p: `Create a typewriter headline: "I build " followed by a word that types out letter by letter (~70ms per letter), pauses, deletes itself faster (~35ms),
      then types the next word from a list, forever. A blinking 3px caret (steps(1) animation) sits after the text.`,
  h: `<div class="wrap"><h4>I build <span class="tw"></span><span class="caret"></span></h4></div>`,
  c: `&{background:#0a0a0c}
      & .wrap{position:absolute;inset:0;display:flex;align-items:center;padding-left:44px}
      & h4{margin:0;font:700 36px var(--f);color:#fafafa;letter-spacing:-.02em}
      & .tw{color:#a78bfa}
      & .caret{display:inline-block;width:3px;height:1em;margin-left:3px;background:#a78bfa;vertical-align:-.12em;animation:blink86 1s steps(1) infinite}
      @keyframes blink86{50%{opacity:0}}`,
  js(b, a) {
    const el = a.$('.tw'), words = ['websites.', 'experiences.', 'fast demos.', 'things people love.']; let w = 0, n = 0, del = false;
    const tick = () => {
      const word = words[w]; n += del ? -1 : 1; el.textContent = word.slice(0, n);
      let wait = del ? 35 : 70;
      if (!del && n === word.length) { del = true; wait = 1400; }
      else if (del && n === 0) { del = false; w = (w + 1) % words.length; wait = 300; }
      a.after(wait, tick);
    };
    a.after(400, tick);
  },
},
{
  n: 'Glitch Text',
  p: `Make a glitch headline: two ::before/::after copies of the text (content: attr(data-text)) in cyan and red, offset by a few pixels and clipped to
      horizontal slices with clip-path: inset(), jumping between random slices and offsets with steps(1) keyframes (2s loop). Glitch faster on hover.`,
  h: `<div class="center"><h4 class="gl" data-t="GLITCH">GLITCH</h4></div>`,
  c: `&{background:#0a0a0c}
      & .gl{position:relative;margin:0;font:900 76px/1 var(--f);letter-spacing:-.02em;color:#fafafa}
      & .gl::before,& .gl::after{content:attr(data-t);position:absolute;inset:0;background:#0a0a0c}
      & .gl::before{color:#22d3ee;left:3px;text-shadow:-2px 0 #22d3ee;animation:gl1 2.2s infinite steps(1)}
      & .gl::after{color:#f43f5e;left:-3px;text-shadow:2px 0 #f43f5e;animation:gl2 1.7s infinite steps(1)}
      & .gl:hover::before,& .gl:hover::after{animation-duration:.4s}
      @keyframes gl1{0%{clip-path:inset(10% 0 70% 0);transform:translate(-3px)}20%{clip-path:inset(40% 0 30% 0);transform:translate(3px)}40%{clip-path:inset(80% 0 5% 0);transform:translate(-2px)}
        60%{clip-path:inset(20% 0 55% 0);transform:translate(4px)}80%{clip-path:inset(55% 0 20% 0);transform:translate(-4px)}100%{clip-path:inset(0 0 95% 0);transform:none}}
      @keyframes gl2{0%{clip-path:inset(65% 0 10% 0);transform:translate(3px)}25%{clip-path:inset(5% 0 80% 0);transform:translate(-3px)}50%{clip-path:inset(35% 0 45% 0);transform:translate(2px)}
        75%{clip-path:inset(85% 0 2% 0);transform:translate(-4px)}100%{clip-path:inset(100% 0 0 0);transform:none}}`,
},
{
  n: 'Image Reveal',
  p: `Two image reveals: (1) a solid purple block wipes across the frame (scaleX 0 → 1 from the left, then 1 → 0 toward the right) and the image appears
      underneath, zooming from 1.3 to 1 — triggered when it scrolls into view; (2) a grayscale image cropped with clip-path: inset(40%) that opens to full color on hover.`,
  h: `<div class="ir"><div class="w1"><img src="${IMG('reveal1', 400, 460)}" alt=""><i class="blk"></i></div><div class="w2"><img src="${IMG('reveal2', 400, 460)}" alt=""></div></div>
      <div class="hint">left plays on view (Replay to see again) · hover the right one</div>`,
  c: `&{background:#0c0c0f}
      & .ir{position:absolute;inset:0;display:flex;gap:20px;align-items:center;justify-content:center;padding-bottom:16px}
      & .w1,& .w2{position:relative;width:190px;height:230px;border-radius:14px;overflow:hidden}
      & img{width:100%;height:100%;object-fit:cover;display:block}
      & .w1 img{opacity:0;transform:scale(1.3)}
      & .blk{position:absolute;inset:0;background:#a78bfa;transform:scaleX(0);transform-origin:left}
      & .go .blk{animation:blk88 1.2s cubic-bezier(.7,0,.2,1) forwards}
      & .go .w1 img{animation:img88 1.1s .6s cubic-bezier(.2,.8,.2,1) forwards}
      @keyframes blk88{0%{transform:scaleX(0);transform-origin:left}49%{transform:scaleX(1);transform-origin:left}50%{transform:scaleX(1);transform-origin:right}100%{transform:scaleX(0);transform-origin:right}}
      @keyframes img88{0%{opacity:1;transform:scale(1.3)}100%{opacity:1;transform:scale(1)}}
      & .w2{background:#18181b}
      & .w2 img{clip-path:inset(38% 34% 38% 34% round 12px);filter:grayscale(1);transition:clip-path .8s cubic-bezier(.7,0,.2,1),filter .8s}
      & .w2:hover img{clip-path:inset(0 0 0 0 round 0);filter:none}`,
  js(b, a) { a.onView(() => a.$('.ir').classList.add('go')); },
},
{
  n: 'Duotone Effect',
  p: `Turn any photo into a two-color duotone with CSS only: the wrapper's background is the light color, the image is grayscale with mix-blend-mode: multiply,
      and an ::after overlay with the dark color uses mix-blend-mode: lighten. Add palette swatches to switch the two colors, and show the original photo on hover.`,
  h: `<div class="dt"><div class="du" style="--a:#1e3a8a;--b:#fde047"><img src="${IMG('duotone', 600, 500)}" alt=""></div>
      <div class="sw">${[['#1e3a8a', '#fde047'], ['#4c0519', '#fb7185'], ['#064e3b', '#a7f3d0'], ['#1e1b4b', '#f97316'], ['#000000', '#e5e5e5']].map(([x, y], i) => `<button class="${i ? '' : 'on'}" style="--a:${x};--b:${y}" aria-label="Palette ${i + 1}"></button>`).join('')}</div></div>
      <div class="hint">pick a palette · hover for the original</div>`,
  c: `&{background:#0c0c0f}
      & .dt{position:absolute;inset:0;display:flex;align-items:center;justify-content:center;gap:24px;padding-bottom:16px}
      & .du{position:relative;width:260px;height:220px;border-radius:16px;overflow:hidden;background:var(--b);transition:background .4s}
      & .du img{width:100%;height:100%;object-fit:cover;display:block;filter:grayscale(1) contrast(1.15);mix-blend-mode:multiply;transition:filter .4s}
      & .du::after{content:"";position:absolute;inset:0;background:var(--a);mix-blend-mode:lighten;transition:background .4s,opacity .4s}
      & .du:hover img{filter:none;mix-blend-mode:normal} & .du:hover::after{opacity:0}
      & .sw{display:flex;flex-direction:column;gap:10px}
      & .sw button{width:34px;height:34px;border-radius:50%;border:2px solid #27272a;background:linear-gradient(135deg,var(--a) 50%,var(--b) 50%);transition:transform .15s,border-color .15s}
      & .sw button.on{border-color:#fff;transform:scale(1.12)}`,
  js(b, a) {
    const du = a.$('.du'), bs = a.$$('.sw button');
    bs.forEach(x => a.on(x, 'click', () => { bs.forEach(y => y.classList.toggle('on', y === x)); du.style.setProperty('--a', x.style.getPropertyValue('--a')); du.style.setProperty('--b', x.style.getPropertyValue('--b')); }));
  },
},
]);
