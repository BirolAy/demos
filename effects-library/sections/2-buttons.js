section('buttons', 'Buttons & Interactive Elements', 'Buttons', [
{
  n: 'Magnetic Button',
  p: `Make a magnetic button: when the cursor comes within 130px of the button's center, the button moves toward the cursor by 35% of the distance and its label by an extra 15%
      (parallax feel). When the cursor leaves, it springs back with a 0.5s cubic-bezier(.2,.8,.2,1) transition. White pill button, dark background, vanilla JS.`,
  h: `<div class="center"><button class="mb"><span>Hover me</span></button></div><div class="hint">move near the button</div>`,
  c: `&{background:#0a0a0a}
      & .mb{padding:18px 34px;border-radius:999px;border:0;background:#fafafa;color:#09090b;font:600 16px var(--f);transition:transform .5s cubic-bezier(.2,.8,.2,1)}
      & .mb span{display:inline-block;transition:transform .5s cubic-bezier(.2,.8,.2,1)}
      & .mb.act,& .mb.act span{transition:transform .12s linear}`,
  js(b, a) {
    const btn = a.$('.mb'), sp = a.$('.mb span');
    const reset = () => { btn.classList.remove('act'); btn.style.transform = sp.style.transform = ''; };
    a.on(b, 'pointermove', e => {
      const r = btn.getBoundingClientRect(), dx = e.clientX - (r.left + r.width / 2), dy = e.clientY - (r.top + r.height / 2);
      if (Math.hypot(dx, dy) < 130) {
        btn.classList.add('act');
        btn.style.transform = `translate(${dx * .35}px,${dy * .35}px)`; sp.style.transform = `translate(${dx * .15}px,${dy * .15}px)`;
      } else reset();
    });
    a.on(b, 'pointerleave', reset);
  },
},
{
  n: 'Glow Button',
  p: `Create a glowing button on a near-black background: dark button with a thin light border and a purple box-shadow glow. Behind it, a ::before pseudo-element with an animated
      gradient (#8b5cf6, #ec4899, #06b6d4) blurred 14px at 50% opacity. On hover the glow goes to full strength; on press it scales to .97.`,
  h: `<div class="center"><button class="gb">Get started</button></div>`,
  c: `&{background:#050507}
      & .gb{position:relative;padding:16px 36px;border-radius:14px;border:1px solid rgba(255,255,255,.15);background:#0b0b12;color:#fff;font:600 16px var(--f);
        box-shadow:0 0 20px rgba(139,92,246,.35),inset 0 0 12px rgba(139,92,246,.2);transition:box-shadow .3s,transform .15s}
      & .gb::before{content:"";position:absolute;inset:-2px;border-radius:16px;background:linear-gradient(90deg,#8b5cf6,#ec4899,#06b6d4,#8b5cf6);background-size:300%;z-index:-1;
        filter:blur(14px);opacity:.5;transition:opacity .3s;animation:glow1 4s linear infinite}
      & .gb:hover{box-shadow:0 0 40px rgba(139,92,246,.6),inset 0 0 18px rgba(139,92,246,.35)}
      & .gb:hover::before{opacity:1}
      & .gb:active{transform:scale(.97)}
      @keyframes glow1{to{background-position:300% 0}}`,
},
{
  n: 'Gradient Button',
  p: `Make two gradient buttons: (1) filled with linear-gradient(110deg, #6366f1, #ec4899, #f59e0b, #6366f1) at background-size 300%, sliding the gradient on hover;
      (2) an outline button whose 2px border is the same gradient (padding-box / border-box background trick) that fills in completely on hover. Both scale to .96 when pressed.`,
  h: `<div class="center"><div class="r"><button class="g1">Gradient fill</button><button class="g2">Gradient border</button></div></div>`,
  c: `&{background:#0b0b12}
      & .r{display:flex;gap:16px;flex-wrap:wrap;justify-content:center}
      & button{padding:15px 28px;border-radius:12px;color:#fff;font:600 15px var(--f);transition:background-position .6s ease,transform .15s}
      & .g1{border:0;background:linear-gradient(110deg,#6366f1,#ec4899,#f59e0b,#6366f1);background-size:300% 100%}
      & .g1:hover{background-position:100% 0}
      & .g2{border:2px solid transparent;background:linear-gradient(#0b0b12,#0b0b12) padding-box,linear-gradient(110deg,#6366f1,#ec4899,#f59e0b) border-box}
      & .g2:hover{background:linear-gradient(110deg,#6366f1,#ec4899,#f59e0b) padding-box,linear-gradient(110deg,#6366f1,#ec4899,#f59e0b) border-box}
      & button:active{transform:scale(.96)}`,
},
{
  n: 'Glass Button',
  p: `Create a glass button over a photo: background rgba(255,255,255,.14), 1px border rgba(255,255,255,.35), backdrop-filter blur(14px) saturate(170%), radius 16px,
      inner top highlight (inset 0 1px 0 rgba(255,255,255,.4)). On hover a diagonal light sheen (::after skewed gradient) sweeps across it. Press scales to .96.`,
  h: `<div class="center"><button class="gl">Explore</button></div>`,
  c: `&{background:url(${IMG('glassbtn', 900, 500)}) center/cover}
      & .gl{position:relative;overflow:hidden;padding:16px 38px;border-radius:16px;border:1px solid rgba(255,255,255,.35);background:rgba(255,255,255,.14);
        backdrop-filter:blur(14px) saturate(170%);-webkit-backdrop-filter:blur(14px) saturate(170%);color:#fff;font:600 16px var(--f);
        box-shadow:0 8px 30px rgba(0,0,0,.25),inset 0 1px 0 rgba(255,255,255,.4);transition:transform .2s,background .2s}
      & .gl::after{content:"";position:absolute;top:0;left:-60%;width:40%;height:100%;background:linear-gradient(100deg,transparent,rgba(255,255,255,.5),transparent);transform:skewX(-20deg);transition:left .7s}
      & .gl:hover::after{left:130%}
      & .gl:hover{background:rgba(255,255,255,.22)}
      & .gl:active{transform:scale(.96)}`,
},
{
  n: '3D Button',
  p: `Build a "pushable" 3D button from 3 layers: a blurred shadow, a darker red edge, and the red front face lifted with translateY(-6px). On hover the front rises to -8px
      with a bouncy transition; on :active it drops to -2px in 34ms so it feels physically pressed. Release eases back over 600ms.`,
  h: `<div class="center"><button class="push"><span class="shadow"></span><span class="edge"></span><span class="front">Press me</span></button></div>`,
  c: `&{background:#18181b}
      & .push{position:relative;border:0;padding:0;background:transparent}
      & .shadow{position:absolute;inset:0;border-radius:14px;background:rgba(0,0,0,.4);transform:translateY(4px);filter:blur(4px);transition:transform .6s cubic-bezier(.3,.7,.4,1)}
      & .edge{position:absolute;inset:0;border-radius:14px;background:linear-gradient(to left,#7f1d1d,#b91c1c 8%,#b91c1c 92%,#7f1d1d)}
      & .front{display:block;position:relative;padding:16px 42px;border-radius:14px;font:700 17px var(--f);color:#fff;background:#ef4444;transform:translateY(-6px);transition:transform .6s cubic-bezier(.3,.7,.4,1)}
      & .push:hover .front{transform:translateY(-8px);transition:transform .25s cubic-bezier(.3,.7,.4,1.5)}
      & .push:active .front{transform:translateY(-2px);transition:transform 34ms}
      & .push:hover .shadow{transform:translateY(6px)}
      & .push:active .shadow{transform:translateY(1px);transition:transform 34ms}`,
},
{
  n: 'Neumorphic Button',
  p: `Create neumorphic (soft UI) buttons on a #e0e5ec background: same-color buttons with two shadows (8px 8px 16px #b8bec7 and -8px -8px 16px #fff).
      When pressed or toggled on, switch to inset shadows and tint the label #6366f1. Include a normal button and a round toggle (power icon) that stays pressed.`,
  h: `<div class="center"><div class="r"><button class="nm">Soft button</button><button class="nm round" aria-label="Power">⏻</button></div></div>`,
  c: `&{background:#e0e5ec}
      & .r{display:flex;gap:28px;align-items:center}
      & .nm{padding:18px 34px;border:0;border-radius:18px;background:#e0e5ec;color:#5b6577;font:600 16px var(--f);box-shadow:8px 8px 16px #b8bec7,-8px -8px 16px #fff;transition:box-shadow .2s,color .2s}
      & .nm:active,& .nm.on{box-shadow:inset 6px 6px 12px #b8bec7,inset -6px -6px 12px #fff;color:#6366f1}
      & .round{width:66px;height:66px;border-radius:50%;padding:0;font-size:24px}`,
  js(b, a) { const r = a.$('.round'); a.on(r, 'click', () => r.classList.toggle('on')); },
},
{
  n: 'Ripple Effect',
  p: `Add a Material-style ripple: on pointerdown, create a span inside the button (overflow hidden) positioned at the click point, sized to the button's largest side,
      that scales from 0 to 4 while fading out over 600ms, then remove it. Works on any button or card.`,
  h: `<div class="center"><div class="r"><button class="rp">Click me</button><div class="rp card">Click this card too</div></div></div>`,
  c: `&{background:#0f172a}
      & .r{display:flex;flex-direction:column;gap:18px;align-items:center}
      & .rp{position:relative;overflow:hidden;padding:16px 40px;border:0;border-radius:12px;background:#2563eb;color:#fff;font:600 16px var(--f);cursor:pointer}
      & .card{width:260px;padding:26px;border-radius:16px;background:#1e293b;color:#cbd5e1;text-align:center;font-weight:500}
      & .rp i{position:absolute;border-radius:50%;background:rgba(255,255,255,.45);transform:scale(0);animation:rip1 .6s ease-out forwards;pointer-events:none}
      @keyframes rip1{to{transform:scale(4);opacity:0}}`,
  js(b, a) {
    a.$$('.rp').forEach(el => a.on(el, 'pointerdown', e => {
      const r = el.getBoundingClientRect(), s = Math.max(r.width, r.height), i = document.createElement('i');
      i.style.cssText = `width:${s}px;height:${s}px;left:${e.clientX - r.left - s / 2}px;top:${e.clientY - r.top - s / 2}px`;
      el.appendChild(i); setTimeout(() => i.remove(), 650);
    }));
  },
},
{
  n: 'Hover Lift',
  p: `Make cards/buttons that lift on hover: translateY(-10px) with a springy cubic-bezier(.34,1.56,.64,1) over 350ms, a colored soft shadow appearing below,
      and the border changing to the accent color (#8b5cf6). Three small cards with an icon and label in a row.`,
  h: `<div class="center"><div class="cards"><div class="lc">🚀<b>Fast</b></div><div class="lc">🎨<b>Pretty</b></div><div class="lc">⚡<b>Snappy</b></div></div></div>`,
  c: `&{background:#0c0c0f}
      & .cards{display:flex;gap:14px}
      & .lc{width:110px;height:120px;border-radius:16px;background:#18181b;border:1px solid #27272a;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:8px;font-size:28px;
        transition:transform .35s cubic-bezier(.34,1.56,.64,1),box-shadow .35s,border-color .35s;cursor:pointer}
      & .lc b{font:600 14px var(--f);color:#e4e4e7}
      & .lc:hover{transform:translateY(-10px);box-shadow:0 18px 35px -10px rgba(139,92,246,.55);border-color:#8b5cf6}`,
},
{
  n: 'Hover Fill',
  p: `Create outline buttons that fill with color on hover using a ::before layer behind the text (z-index -1, parent overflow hidden + z-index 0). Three variants:
      fill sliding in from the left (scaleX), a circle growing from the center, and a fill rising from the bottom. Text color flips from white to black. Easing cubic-bezier(.7,0,.2,1).`,
  h: `<div class="center"><div class="w"><button class="hf l">From left</button><button class="hf c">From center</button><button class="hf u">From bottom</button></div></div>`,
  c: `&{background:#0a0a0a}
      & .w{display:flex;gap:14px;flex-wrap:wrap;justify-content:center;padding:0 20px}
      & .hf{position:relative;overflow:hidden;z-index:0;padding:14px 24px;border:2px solid #f4f4f5;border-radius:10px;background:transparent;color:#f4f4f5;font:600 15px var(--f);transition:color .4s}
      & .hf::before{content:"";position:absolute;inset:0;background:#f4f4f5;z-index:-1;transition:transform .45s cubic-bezier(.7,0,.2,1)}
      & .hf:hover{color:#09090b}
      & .l::before{transform:scaleX(0);transform-origin:left} & .l:hover::before{transform:scaleX(1)}
      & .c::before{inset:auto;left:50%;top:50%;width:260px;height:260px;border-radius:50%;transform:translate(-50%,-50%) scale(0)} & .c:hover::before{transform:translate(-50%,-50%) scale(1)}
      & .u::before{transform:translateY(101%)} & .u:hover::before{transform:none}`,
},
{
  n: 'Border Animation',
  p: `Make an animated gradient border that travels around a button and a card: register @property --angle, set a 2px transparent border with
      background: linear-gradient(#0b0b12,#0b0b12) padding-box, conic-gradient(from var(--angle), transparent 60%, #22d3ee, #a855f7 85%, transparent) border-box,
      and animate --angle to 360deg (3s linear infinite).`,
  h: `<div class="center"><div class="r"><button class="ba">Animated border</button><div class="ba card"><b>Pro plan</b><span>Glowing edge that never stops</span></div></div></div>`,
  c: `@property --bang{syntax:'<angle>';inherits:false;initial-value:0deg}
      &{background:#0b0b12}
      & .r{display:flex;flex-direction:column;gap:20px;align-items:center}
      & .ba{border:2px solid transparent;border-radius:14px;color:#fff;
        background:linear-gradient(#0b0b12,#0b0b12) padding-box,conic-gradient(from var(--bang),transparent 60%,#22d3ee,#a855f7 85%,transparent) border-box;animation:bspin 3s linear infinite}
      & button.ba{padding:15px 32px;font:600 16px var(--f)}
      & .card{width:260px;padding:20px;border-radius:18px;animation-duration:4.5s}
      & .card b{display:block;font-size:17px} & .card span{font-size:13px;color:#a1a1aa}
      @keyframes bspin{to{--bang:360deg}}`,
},
{
  n: 'Animated Underline',
  p: `Make link underlines that animate on hover using an ::after bar (2px, #a78bfa) scaled with scaleX: (1) grows from the left, (2) grows from the center,
      (3) slides through (enters from the left, leaves to the right by switching transform-origin), (4) a thick highlighter that grows behind the text using background-size.`,
  h: `<div class="center"><div class="links"><a class="ul a1">Grow from left</a><a class="ul a2">Grow from center</a><a class="ul a3">Slide through</a><a class="ul a4">Highlighter</a></div></div>`,
  c: `&{background:#0c0c0f}
      & .links{display:flex;flex-direction:column;gap:16px;align-items:center}
      & .ul{position:relative;color:#f4f4f5;text-decoration:none;font:600 22px var(--f);cursor:pointer}
      & .ul::after{content:"";position:absolute;left:0;bottom:-4px;height:2px;width:100%;background:#a78bfa;transform:scaleX(0);transition:transform .35s cubic-bezier(.7,0,.2,1)}
      & .a1::after{transform-origin:left} & .a1:hover::after{transform:scaleX(1)}
      & .a2::after{transform-origin:center} & .a2:hover::after{transform:scaleX(1)}
      & .a3::after{transform-origin:right} & .a3:hover::after{transform:scaleX(1);transform-origin:left}
      & .a4{background:linear-gradient(rgba(167,139,250,.45),rgba(167,139,250,.45)) 0 90%/0% 40% no-repeat;transition:background-size .35s cubic-bezier(.7,0,.2,1)}
      & .a4:hover{background-size:100% 40%} & .a4::after{display:none}`,
},
{
  n: 'Split Button',
  p: `Build a split button: a main action ("Deploy") joined to a small caret button. Clicking the caret opens a dropdown (fade + slight scale from the top-right)
      with secondary actions; picking one runs it and updates the main label. Close on outside click or Escape. Green #16a34a, dark menu.`,
  h: `<div class="wrap"><div class="sb"><button class="main">Deploy</button><button class="car" aria-label="More deploy options" aria-expanded="false">▾</button>
      <div class="menu"><button>Deploy to staging</button><button>Deploy preview</button><button>Schedule deploy…</button></div></div></div>`,
  c: `&{background:#0c0c0f}
      & .wrap{position:absolute;inset:0;display:flex;justify-content:center;padding-top:70px}
      & .sb{position:relative;display:flex;height:max-content}
      & .main,& .car{border:0;background:#16a34a;color:#fff;font:600 15px var(--f);padding:13px 22px;transition:background .2s}
      & .main{border-radius:10px 0 0 10px} & .main:active,& .car:active{background:#166534}
      & .car{border-radius:0 10px 10px 0;padding:13px 14px;border-left:1px solid rgba(0,0,0,.25)}
      & .main:hover,& .car:hover{background:#15803d}
      & .menu{position:absolute;top:calc(100% + 8px);right:0;min-width:200px;padding:6px;border-radius:12px;background:#18181b;border:1px solid #27272a;box-shadow:0 20px 40px rgba(0,0,0,.5);
        opacity:0;transform:translateY(-6px) scale(.97);transform-origin:top right;pointer-events:none;transition:.18s}
      & .sb.open .menu{opacity:1;transform:none;pointer-events:auto}
      & .menu button{display:block;width:100%;text-align:left;padding:9px 12px;border:0;border-radius:8px;background:none;color:#e4e4e7;font:500 14px var(--f)}
      & .menu button:hover{background:#27272a}`,
  js(b, a) {
    const sb = a.$('.sb'), car = a.$('.car'), main = a.$('.main');
    const set = v => { sb.classList.toggle('open', v); car.setAttribute('aria-expanded', v); };
    a.on(car, 'click', e => { e.stopPropagation(); set(!sb.classList.contains('open')); });
    a.on(document, 'click', e => { if (!sb.contains(e.target)) set(false); });
    a.on(document, 'keydown', e => { if (e.key === 'Escape') set(false); });
    a.$$('.menu button').forEach(x => a.on(x, 'click', () => { main.textContent = x.textContent.replace('…', ''); set(false); }));
  },
},
{
  n: 'Floating Action Button (FAB)',
  p: `Create a floating action button fixed bottom-right: a round red (#f43f5e) "+" button with a soft colored shadow. Clicking it rotates the + by 135deg into an ×
      and pops out 3 smaller action buttons above it, one after another (staggered spring animation); clicking again tucks them back in reverse order.`,
  h: `<div class="fab"><button class="mini" style="--i:1" aria-label="Write">✎</button><button class="mini" style="--i:2" aria-label="Photo">📷</button><button class="mini" style="--i:3" aria-label="Link">🔗</button>
      <button class="main" aria-label="Open actions">+</button></div><div class="hint">click the +</div>`,
  c: `&{background:#0f0f13}
      & .fab{position:absolute;right:24px;bottom:22px;display:flex;flex-direction:column;align-items:center;gap:12px}
      & .main{width:58px;height:58px;border-radius:50%;border:0;background:#f43f5e;color:#fff;font-size:30px;line-height:1;box-shadow:0 10px 25px rgba(244,63,94,.45);transition:transform .35s cubic-bezier(.34,1.56,.64,1)}
      & .fab.open .main{transform:rotate(135deg)}
      & .mini{width:44px;height:44px;border-radius:50%;border:0;background:#27272a;color:#fff;font-size:17px;opacity:0;transform:translateY(24px) scale(.5);pointer-events:none;
        transition:.3s cubic-bezier(.34,1.56,.64,1);transition-delay:calc((var(--i) - 1) * 40ms)}
      & .fab.open .mini{opacity:1;transform:none;pointer-events:auto;transition-delay:calc((3 - var(--i)) * 60ms)}
      & .mini:hover{background:#3f3f46}`,
  js(b, a) { const f = a.$('.fab'); a.on(a.$('.main'), 'click', () => f.classList.toggle('open')); },
},
{
  n: 'Morphing Button',
  p: `Make a button that morphs into an input: "Join the waitlist" pill expands (width transition, cubic-bezier(.7,0,.2,1)) into an email field with a round send button
      that pops in. On send, the whole thing shrinks into a green circle with a ✓, then resets after ~2s. Escape closes it.`,
  h: `<div class="center"><div class="mo"><button class="b">Join the waitlist</button><input placeholder="you@email.com" aria-label="Email"><button class="go" aria-label="Send">→</button></div></div>`,
  c: `&{background:#0c0c0f}
      & .mo{position:relative;width:210px;height:52px;border-radius:26px;background:#fafafa;transition:width .5s cubic-bezier(.7,0,.2,1),background .3s;overflow:hidden}
      & .mo.open{width:320px}
      & .b{position:absolute;inset:0;border:0;background:none;color:#09090b;font:600 15px var(--f);transition:opacity .2s}
      & .mo.open .b,& .mo.done .b{opacity:0;pointer-events:none}
      & input{position:absolute;left:0;top:0;height:100%;width:calc(100% - 52px);border:0;background:none;padding:0 20px;font:500 15px var(--f);color:#09090b;outline:none;opacity:0;pointer-events:none;transition:opacity .3s .2s}
      & .mo.open input{opacity:1;pointer-events:auto}
      & .go{position:absolute;right:5px;top:5px;width:42px;height:42px;border-radius:50%;border:0;background:#09090b;color:#fff;font-size:18px;transform:scale(0);transition:transform .35s .25s cubic-bezier(.34,1.56,.64,1),background .3s}
      & .mo.open .go,& .mo.done .go{transform:scale(1)}
      & .mo.done{width:52px;background:#22c55e} & .mo.done input{opacity:0;transition-delay:0s} & .mo.done .go{background:#22c55e}`,
  js(b, a) {
    const mo = a.$('.mo'), inp = a.$('input'), go = a.$('.go');
    const reset = () => { mo.className = 'mo'; go.textContent = '→'; inp.value = ''; };
    a.on(a.$('.b'), 'click', () => { mo.classList.add('open'); setTimeout(() => inp.focus({ preventScroll: true }), 300); });
    const send = () => { mo.classList.remove('open'); mo.classList.add('done'); go.textContent = '✓'; a.after(2000, reset); };
    a.on(go, 'click', send);
    a.on(inp, 'keydown', e => { if (e.key === 'Enter') send(); if (e.key === 'Escape') reset(); });
  },
},
{
  n: 'Loading Button',
  p: `Create a submit button with states: idle ("Send message") → loading (a small spinning ring appears next to "Sending…", button disabled) → success
      (turns green, "Sent ✓") → back to idle after 1.6s. Smooth background-color transitions, press scale .97, indigo #4f46e5.`,
  h: `<div class="center"><button class="lb"><span class="sp"></span><span class="tx">Send message</span></button></div>`,
  c: `&{background:#0c0c0f}
      & .lb{display:inline-flex;align-items:center;justify-content:center;gap:10px;min-width:190px;height:50px;padding:0 24px;border:0;border-radius:12px;background:#4f46e5;color:#fff;font:600 15px var(--f);transition:background .3s,transform .15s}
      & .lb:active{transform:scale(.97)}
      & .sp{width:18px;height:18px;border:2.5px solid rgba(255,255,255,.35);border-top-color:#fff;border-radius:50%;display:none;animation:spin1 .7s linear infinite}
      & .lb.load .sp{display:block}
      & .lb.load{background:#4338ca;pointer-events:none}
      & .lb.ok{background:#16a34a}
      @keyframes spin1{to{transform:rotate(360deg)}}`,
  js(b, a) {
    const btn = a.$('.lb'), tx = a.$('.tx');
    a.on(btn, 'click', () => {
      if (btn.classList.contains('load') || btn.classList.contains('ok')) return;
      btn.classList.add('load'); tx.textContent = 'Sending…';
      a.after(1600, () => { btn.classList.replace('load', 'ok'); tx.textContent = 'Sent ✓';
        a.after(1600, () => { btn.classList.remove('ok'); tx.textContent = 'Send message'; }); });
    });
  },
},
]);
