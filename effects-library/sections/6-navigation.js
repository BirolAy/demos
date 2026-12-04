const PH = n => '<div class="ph"></div>'.repeat(n);

section('navigation', 'Navigation & Menus', 'Navigation', [
{
  n: 'Sticky Navbar',
  p: `Make a navbar that sits below the hero and sticks to the top once you scroll past it: position: sticky; top: 0; z-index above content,
      dark background with a 1px bottom border, logo left and links right.`,
  h: `<div class="sc"><div class="hero">Scroll down ↓</div><nav class="nb"><b>Logo</b><span>Home</span><span>Work</span><span>Contact</span></nav>${PH(9)}</div>`,
  c: `& .hero{height:150px;display:grid;place-items:center;background:linear-gradient(135deg,#1e3a8a,#7c3aed);color:#fff;font:700 22px var(--f)}
      & .nb{position:sticky;top:0;z-index:2;display:flex;gap:18px;align-items:center;padding:14px 20px;background:#0f0f12;border-bottom:1px solid #27272a;color:#a1a1aa;font:500 14px var(--f)}
      & .nb b{color:#fff;margin-right:auto} & .nb span{cursor:pointer} & .nb span:hover{color:#fff}`,
},
{
  n: 'Glass Navbar',
  p: `Create a floating glass navbar that stays at the top while colorful content scrolls underneath: position: sticky, background rgba(255,255,255,.1),
      backdrop-filter: blur(16px) saturate(180%), 1px white 18% border, 14px radius, inset from the edges.`,
  h: `<div class="sc"><nav class="nb"><b>Glass</b><span>Shop</span><span>About</span><span>Cart</span></nav>
      <div class="gr">${[1, 2, 3, 4, 5, 6].map(i => `<img src="${IMG('gnav' + i, 400, 300)}" alt="">`).join('')}</div></div><div class="hint">scroll inside</div>`,
  c: `&{background:#0c0c0f}
      & .nb{position:sticky;top:10px;margin:10px 12px 0;z-index:2;display:flex;gap:18px;align-items:center;padding:12px 18px;border-radius:14px;background:rgba(255,255,255,.1);
        backdrop-filter:blur(16px) saturate(180%);-webkit-backdrop-filter:blur(16px) saturate(180%);border:1px solid rgba(255,255,255,.18);color:#fff;font:500 14px var(--f);box-shadow:0 10px 30px rgba(0,0,0,.25)}
      & .nb b{margin-right:auto}
      & .gr{display:grid;grid-template-columns:1fr 1fr;gap:10px;padding:12px}
      & .gr img{width:100%;height:150px;object-fit:cover;border-radius:12px;display:block}`,
},
{
  n: 'Mega Menu',
  p: `Build a mega menu: hovering "Products" in the navbar opens a wide panel under the nav with columns of grouped links and a highlighted feature card.
      It fades and slides in (opacity + translateY, 0.22s), stays open while hovering the panel (add an invisible bridge over the gap) and also opens on keyboard focus (:focus-within).`,
  h: `<nav class="nb"><b>Brand</b><div class="it has"><button>Products ▾</button><div class="mega">
      <div><h5>Build</h5><a>Websites</a><a>Online stores</a><a>Mobile apps</a></div><div><h5>Grow</h5><a>Analytics</a><a>SEO tools</a><a>Email</a></div>
      <div class="feat"><b>New: AI Studio</b><span>Design faster with prompts →</span></div></div></div><div class="it"><button>Pricing</button></div><div class="it"><button>About</button></div></nav>
      <div class="pg">${PH(3)}</div><div class="hint">hover “Products”</div>`,
  c: `&{background:#0c0c0f}
      & .nb{display:flex;align-items:center;gap:4px;padding:12px 18px;border-bottom:1px solid #27272a;position:relative;z-index:3;background:#0f0f12}
      & .nb>b{color:#fff;font:700 15px var(--f);margin-right:14px}
      & .it>button{border:0;background:none;color:#d4d4d8;font:500 14px var(--f);padding:8px 12px;border-radius:8px}
      & .it>button:hover,& .has:hover>button{background:#1f1f23;color:#fff}
      & .mega{position:absolute;left:12px;right:12px;top:calc(100% + 6px);display:grid;grid-template-columns:1fr 1fr 1.3fr;gap:16px;padding:18px;border-radius:16px;background:#18181b;border:1px solid #27272a;
        box-shadow:0 30px 60px rgba(0,0,0,.5);opacity:0;transform:translateY(-8px);pointer-events:none;transition:.22s cubic-bezier(.2,.8,.2,1)}
      & .mega::before{content:"";position:absolute;left:0;right:0;top:-12px;height:12px}
      & .has:hover .mega,& .has:focus-within .mega{opacity:1;transform:none;pointer-events:auto}
      & h5{margin:0 0 8px;font:600 11px var(--f);letter-spacing:.08em;text-transform:uppercase;color:#71717a}
      & .mega a{display:block;padding:6px 8px;margin:0 -8px;border-radius:8px;color:#e4e4e7;font:500 14px var(--f);cursor:pointer}
      & .mega a:hover{background:#27272a}
      & .feat{border-radius:12px;padding:14px;background:linear-gradient(135deg,#4f46e5,#9333ea);color:#fff;display:flex;flex-direction:column;justify-content:flex-end;gap:4px;font:700 15px var(--f)}
      & .feat span{font:13px var(--f);opacity:.85}`,
},
{
  n: 'Fullscreen Navigation',
  p: `Make a fullscreen menu: a round hamburger button morphs into an ×, and a black overlay expands from the button as a growing clip-path circle
      (0.7s cubic-bezier(.7,0,.2,1)). Big menu links slide up from behind masks one after another (staggered delays) and turn purple on hover.`,
  h: `<div class="pg"><b>Studio</b><button class="hb" aria-label="Menu"><i></i><i></i></button></div>
      <div class="ov"><ul>${['Home', 'Projects', 'Studio', 'Contact'].map(t => `<li><a>${t}</a></li>`).join('')}</ul></div>`,
  c: `& .pg{position:absolute;inset:0;padding:18px 20px;display:flex;justify-content:space-between;align-items:flex-start;color:#fff;font:700 16px var(--f);background:linear-gradient(rgba(0,0,0,.3),transparent 40%),url(${IMG('fsnav', 900, 500)}) center/cover}
      & .hb{position:relative;z-index:6;width:44px;height:44px;border-radius:50%;border:0;background:#fff;transition:transform .15s}
      & .hb:active{transform:scale(.92)}
      & .hb i{position:absolute;left:13px;right:13px;height:2px;background:#000;transition:transform .35s cubic-bezier(.7,0,.2,1)}
      & .hb i:first-child{top:18px} & .hb i:last-child{top:24px}
      &.open .hb i:first-child{transform:translateY(3px) rotate(45deg)} &.open .hb i:last-child{transform:translateY(-3px) rotate(-45deg)}
      & .ov{position:absolute;inset:0;z-index:5;background:#0a0a0a;clip-path:circle(0 at calc(100% - 42px) 40px);transition:clip-path .7s cubic-bezier(.7,0,.2,1);display:flex;align-items:center;padding-left:40px}
      &.open .ov{clip-path:circle(150% at calc(100% - 42px) 40px)}
      & ul{list-style:none;margin:0;padding:0} & li{overflow:hidden}
      & li a{display:block;font:800 38px/1.15 var(--f);color:#fafafa;letter-spacing:-.03em;transform:translateY(100%);transition:transform .5s cubic-bezier(.2,.8,.2,1),color .2s;cursor:pointer}
      &.open li a{transform:none} & li a:hover{color:#a78bfa}
      &.open li:nth-child(1) a{transition-delay:.25s} &.open li:nth-child(2) a{transition-delay:.3s} &.open li:nth-child(3) a{transition-delay:.35s} &.open li:nth-child(4) a{transition-delay:.4s}`,
  js(b, a) { a.on(a.$('.hb'), 'click', () => b.classList.toggle('open')); },
},
{
  n: 'Hamburger Morph',
  p: `Create three hamburger icons from three 2.5px bars that morph on click with a bouncy cubic-bezier(.68,-.6,.32,1.6): (1) into an ×
      (top/bottom bars move to the middle and rotate ±45deg, middle fades), (2) into a back arrow ←, (3) into a +. Toggle a class on click.`,
  h: `<div class="center"><div class="hs"><button class="hm x" aria-label="Menu to close"><i></i><i></i><i></i></button><button class="hm ar" aria-label="Menu to arrow"><i></i><i></i><i></i></button>
      <button class="hm pl" aria-label="Menu to plus"><i></i><i></i><i></i></button></div></div><div class="hint">click each icon</div>`,
  c: `&{background:#0c0c0f}
      & .hs{display:flex;gap:26px}
      & .hm{position:relative;width:64px;height:64px;border-radius:18px;border:1px solid #27272a;background:#141418;transition:transform .15s}
      & .hm:active{transform:scale(.92)}
      & .hm i{position:absolute;left:20px;width:24px;height:2.5px;border-radius:2px;background:#fafafa;transition:transform .45s cubic-bezier(.68,-.6,.32,1.6),opacity .2s}
      & .hm i:nth-child(1){top:23px} & .hm i:nth-child(2){top:30.5px} & .hm i:nth-child(3){top:38px}
      & .x.on i:nth-child(1){transform:translateY(7.5px) rotate(45deg)} & .x.on i:nth-child(2){opacity:0;transform:scaleX(0)} & .x.on i:nth-child(3){transform:translateY(-7.5px) rotate(-45deg)}
      & .ar i{transform-origin:left center}
      & .ar.on i:nth-child(1){transform:translateY(7.5px) rotate(-40deg) scaleX(.55)} & .ar.on i:nth-child(3){transform:translateY(-7.5px) rotate(40deg) scaleX(.55)}
      & .pl.on i:nth-child(1){transform:translateY(7.5px) rotate(90deg)} & .pl.on i:nth-child(3){transform:translateY(-7.5px);opacity:0}`,
  js(b, a) { a.$$('.hm').forEach(h => a.on(h, 'click', () => h.classList.toggle('on'))); },
},
{
  n: 'Dropdown Menu',
  p: `Build an accessible dropdown: a trigger button with aria-expanded that opens a menu (scale .95 → 1 and fade from the top, 0.18s). Items have icons;
      the last one is a red "Delete". Arrow keys move focus between items, Escape closes and returns focus to the button, clicking outside closes it.`,
  h: `<div class="dw"><div class="dd"><button class="tr" aria-haspopup="menu" aria-expanded="false">Options <span>▾</span></button>
      <div class="mn" role="menu"><button role="menuitem">✎ Edit</button><button role="menuitem">⧉ Duplicate</button><button role="menuitem">⇪ Share</button><hr><button role="menuitem" class="del">🗑 Delete</button></div></div></div>`,
  c: `&{background:#0c0c0f}
      & .dw{position:absolute;inset:0;display:flex;justify-content:center;padding-top:50px}
      & .dd{position:relative;height:max-content}
      & .tr{display:flex;gap:8px;align-items:center;padding:11px 16px;border-radius:10px;border:1px solid #2e2e35;background:#18181b;color:#fafafa;font:600 14px var(--f);transition:background .2s}
      & .tr:hover{background:#202024} & .tr span{transition:transform .2s} & .dd.open .tr span{transform:rotate(180deg)}
      & .mn{position:absolute;top:calc(100% + 8px);left:0;min-width:180px;padding:6px;border-radius:12px;background:#18181b;border:1px solid #27272a;box-shadow:0 20px 40px rgba(0,0,0,.5);
        opacity:0;transform:scale(.95) translateY(-4px);transform-origin:top left;pointer-events:none;transition:.18s cubic-bezier(.2,.8,.2,1)}
      & .dd.open .mn{opacity:1;transform:none;pointer-events:auto}
      & .mn button{display:block;width:100%;text-align:left;padding:9px 12px;border:0;border-radius:8px;background:none;color:#e4e4e7;font:500 14px var(--f);outline:none}
      & .mn button:hover,& .mn button:focus{background:#27272a}
      & .mn .del{color:#f87171} & hr{border:0;border-top:1px solid #27272a;margin:6px 0}`,
  js(b, a) {
    const dd = a.$('.dd'), tr = a.$('.tr'), items = a.$$('.mn button');
    const set = (v, focus) => { dd.classList.toggle('open', v); tr.setAttribute('aria-expanded', v); if (v && focus) items[0].focus({ preventScroll: true }); };
    a.on(tr, 'click', () => set(!dd.classList.contains('open'), true));
    a.on(document, 'click', e => { if (!dd.contains(e.target)) set(false); });
    a.on(dd, 'keydown', e => {
      const i = items.indexOf(document.activeElement);
      if (e.key === 'ArrowDown') { e.preventDefault(); if (!dd.classList.contains('open')) set(true, true); else items[(i + 1) % items.length].focus(); }
      if (e.key === 'ArrowUp') { e.preventDefault(); items[(i - 1 + items.length) % items.length].focus(); }
      if (e.key === 'Escape') { set(false); tr.focus(); }
    });
    items.forEach(it => a.on(it, 'click', () => { set(false); tr.focus(); }));
  },
},
{
  n: 'Floating Navbar',
  p: `Make a floating pill navbar centered at the top: glass pill (blur, subtle border, shadow) with a white "active" indicator that slides behind the selected item —
      move it by setting its width and translateX to the clicked button's offsetWidth/offsetLeft with a springy transition. Active text turns dark.`,
  h: `<div class="bgp"><h4>Floating nav</h4><p>Click the links above.</p></div>
      <nav class="fn"><span class="ind"></span><button class="on">Home</button><button>Work</button><button>Blog</button><button>Contact</button></nav>`,
  c: `& .bgp{position:absolute;inset:0;display:flex;flex-direction:column;justify-content:center;align-items:center;background:radial-gradient(circle at 30% 80%,#4c1d95,transparent 50%),radial-gradient(circle at 80% 30%,#0e7490,transparent 50%),#0f172a;color:#fff}
      & .bgp h4{font:800 34px var(--f);margin:30px 0 4px;letter-spacing:-.02em} & .bgp p{margin:0;color:rgba(255,255,255,.6);font:14px var(--f)}
      & .fn{position:absolute;top:18px;left:50%;transform:translateX(-50%);display:flex;padding:5px;border-radius:999px;background:rgba(255,255,255,.08);
        backdrop-filter:blur(14px);-webkit-backdrop-filter:blur(14px);border:1px solid rgba(255,255,255,.12);box-shadow:0 10px 30px rgba(0,0,0,.35)}
      & .fn button{position:relative;z-index:1;border:0;background:none;color:rgba(255,255,255,.75);font:600 14px var(--f);padding:9px 16px;border-radius:999px;transition:color .3s}
      & .fn button.on{color:#0f172a}
      & .ind{position:absolute;top:5px;bottom:5px;left:0;border-radius:999px;background:#fff;transition:transform .45s cubic-bezier(.34,1.3,.64,1),width .45s cubic-bezier(.34,1.3,.64,1)}`,
  js(b, a) {
    const ind = a.$('.ind'), bs = a.$$('.fn button');
    const go = x => { bs.forEach(y => y.classList.toggle('on', y === x)); ind.style.width = x.offsetWidth + 'px'; ind.style.transform = `translateX(${x.offsetLeft}px)`; };
    bs.forEach(x => a.on(x, 'click', () => go(x))); go(bs[0]);
  },
},
{
  n: 'Scroll-Aware Navbar',
  p: `Make a navbar that reacts to scrolling: transparent and tall at the very top, becomes compact with a blurred dark background after 20px,
      slides up out of view (translateY(-100%)) when scrolling down, and slides back in as soon as you scroll up. Compare the current scrollTop with the last one.`,
  h: `<nav class="sa"><b>Logo</b><span>Menu</span></nav><div class="sc"><div class="hero"></div>${PH(12)}</div><div class="hint">scroll down, then up</div>`,
  c: `& .sa{position:absolute;top:0;left:0;right:0;z-index:3;display:flex;justify-content:space-between;padding:22px 22px;color:#fff;font:600 15px var(--f);
        transition:transform .35s cubic-bezier(.2,.8,.2,1),padding .3s,background .3s,border-color .3s;border-bottom:1px solid transparent}
      & .sa.solid{padding:12px 22px;background:rgba(15,15,18,.82);backdrop-filter:blur(12px);-webkit-backdrop-filter:blur(12px);border-color:#27272a}
      & .sa.hide{transform:translateY(-100%)}
      & .hero{height:170px;background:linear-gradient(160deg,#0f766e,#1e1b4b)}`,
  js(b, a) {
    const nav = a.$('.sa'); let last = 0;
    a.scroll(a.$('.sc'), (p, st) => { nav.classList.toggle('solid', st > 20); if (Math.abs(st - last) > 4) { nav.classList.toggle('hide', st > last && st > 80); last = st; } });
  },
},
{
  n: 'Breadcrumb Navigation',
  p: `Build a breadcrumb trail (nav > ol) with › separators: clicking a crumb navigates up (removes everything after it); the current page is bold and not a link.
      When the path has more than 4 levels, collapse the middle ones into a "…" button that expands them. New crumbs fade in.`,
  h: `<div class="center"><div><nav class="bc" aria-label="Breadcrumb"><ol></ol></nav><button class="rs">Go deeper +</button></div></div><div class="hint">click a crumb · click … to expand</div>`,
  c: `&{background:#0c0c0f}
      & .center>div{display:flex;flex-direction:column;align-items:center;gap:18px;padding:0 16px}
      & ol{display:flex;align-items:center;flex-wrap:wrap;gap:2px;list-style:none;margin:0;padding:8px 10px;border-radius:12px;background:#141418;border:1px solid #27272a}
      & li{display:flex;align-items:center;gap:2px;animation:bcin .3s ease both}
      & li+li::before{content:"›";color:#52525b;margin:0 4px}
      & ol button{border:0;background:none;color:#a1a1aa;font:500 14px var(--f);padding:6px 8px;border-radius:8px;transition:background .2s,color .2s}
      & ol button:hover{background:#27272a;color:#fff}
      & li[aria-current] span{color:#fafafa;font:600 14px var(--f);padding:6px 8px}
      & .rs{border:1px solid #27272a;background:none;color:#a1a1aa;font:500 13px var(--f);padding:8px 14px;border-radius:999px}
      & .rs:hover{color:#fff}
      @keyframes bcin{from{opacity:0;transform:translateX(-6px)}}`,
  js(b, a) {
    const ALL = ['Home', 'Library', 'Design', 'Effects', 'Navigation', 'Breadcrumbs', 'Example'];
    const ol = a.$('ol'); let depth = 6, open = false;
    const draw = () => {
      const path = ALL.slice(0, depth + 1); let items = path.map((t, i) => [t, i]);
      if (!open && path.length > 4) items = [items[0], ['…', -1], ...items.slice(-2)];
      ol.innerHTML = items.map(([t, i], k) => k === items.length - 1 ? `<li aria-current="page"><span>${t}</span></li>` : `<li><button data-i="${i}">${t}</button></li>`).join('');
    };
    a.on(ol, 'click', e => { const x = e.target.closest('button'); if (!x) return; if (x.dataset.i === '-1') open = true; else { depth = +x.dataset.i; open = false; } draw(); });
    a.on(a.$('.rs'), 'click', () => { depth = Math.min(ALL.length - 1, depth + 1); draw(); });
    draw();
  },
},
{
  n: 'Command Palette',
  p: `Create a command palette (like ⌘K / Ctrl+K): a centered modal with a search input over a blurred backdrop. Typing filters the command list,
      ↑/↓ move the highlighted item, Enter runs it, Escape or clicking the backdrop closes it. Open with Ctrl/⌘+K or the search button. Pop-in scale animation.`,
  h: `<div class="center"><button class="open">Search commands… <kbd>Ctrl K</kbd></button></div><div class="toast"></div>
      <div class="cp-ov"><div class="cp" role="dialog" aria-label="Command palette"><input placeholder="Type a command or search…" aria-label="Search commands"><ul></ul><div class="ft">↑↓ navigate · ↵ select · esc close</div></div></div>`,
  c: `&{background:#0c0c0f}
      & .open{display:flex;gap:30px;align-items:center;padding:12px 14px 12px 18px;border-radius:12px;border:1px solid #27272a;background:#141418;color:#71717a;font:500 14px var(--f);transition:border-color .2s}
      & .open:hover{border-color:#3f3f46}
      & kbd{font:600 11px var(--f);padding:3px 6px;border-radius:6px;background:#27272a;color:#d4d4d8}
      & .cp-ov{position:absolute;inset:0;background:rgba(0,0,0,.5);backdrop-filter:blur(3px);-webkit-backdrop-filter:blur(3px);opacity:0;pointer-events:none;transition:opacity .18s;z-index:5}
      &.on .cp-ov{opacity:1;pointer-events:auto}
      & .cp{position:absolute;left:50%;top:20px;width:min(420px,90%);transform:translateX(-50%) scale(.96);transition:transform .2s cubic-bezier(.2,.8,.2,1);border-radius:14px;background:#18181b;border:1px solid #2e2e33;box-shadow:0 30px 60px rgba(0,0,0,.6);overflow:hidden}
      &.on .cp{transform:translateX(-50%)}
      & input{width:100%;padding:14px 16px;border:0;border-bottom:1px solid #27272a;background:none;color:#fafafa;font:500 15px var(--f);outline:none}
      & ul{list-style:none;margin:0;padding:6px;height:170px;overflow:auto}
      & li{display:flex;gap:10px;align-items:center;padding:9px 10px;border-radius:8px;color:#d4d4d8;font:14px var(--f);cursor:pointer}
      & li.sel{background:#27272a;color:#fff} & li small{margin-left:auto;color:#71717a;font-size:12px}
      & .empty{color:#71717a;padding:14px 10px;font:14px var(--f)}
      & .ft{padding:8px 12px;border-top:1px solid #27272a;color:#71717a;font:12px var(--f)}
      & .toast{position:absolute;left:50%;bottom:20px;transform:translate(-50%,20px);opacity:0;padding:8px 14px;border-radius:999px;background:#fafafa;color:#0a0a0a;font:600 13px var(--f);transition:.3s}
      & .toast.show{opacity:1;transform:translate(-50%,0)}`,
  js(b, a) {
    const CMDS = [['📄', 'New file', 'Ctrl N'], ['📁', 'Open project', 'Ctrl O'], ['🔍', 'Search in files', 'Ctrl ⇧ F'], ['🎨', 'Change theme', ''], ['⚙️', 'Open settings', 'Ctrl ,'], ['🚀', 'Deploy site', ''], ['👤', 'Switch account', ''], ['🌙', 'Toggle dark mode', 'Ctrl D']];
    const inp = a.$('input'), ul = a.$('ul'), toast = a.$('.toast'); let list = CMDS, sel = 0;
    const draw = () => {
      ul.innerHTML = list.length ? list.map(([i, t, k], n) => `<li class="${n === sel ? 'sel' : ''}" data-n="${n}"><span>${i}</span>${t}<small>${k}</small></li>`).join('') : '<div class="empty">No results</div>';
      ul.querySelector('.sel')?.scrollIntoView({ block: 'nearest' });
    };
    const open = v => { b.classList.toggle('on', v); if (v) { inp.value = ''; list = CMDS; sel = 0; draw(); setTimeout(() => inp.focus({ preventScroll: true }), 50); } };
    const run = n => { if (!list[n]) return; toast.textContent = 'Ran: ' + list[n][1]; toast.classList.add('show'); a.after(1400, () => toast.classList.remove('show')); open(false); };
    a.on(a.$('.open'), 'click', () => open(true));
    a.on(a.$('.cp-ov'), 'click', e => { if (e.target === e.currentTarget) open(false); });
    a.on(inp, 'input', () => { const q = inp.value.toLowerCase(); list = CMDS.filter(c => c[1].toLowerCase().includes(q)); sel = 0; draw(); });
    a.on(inp, 'keydown', e => {
      if (e.key === 'ArrowDown') { e.preventDefault(); sel = Math.min(list.length - 1, sel + 1); draw(); }
      if (e.key === 'ArrowUp') { e.preventDefault(); sel = Math.max(0, sel - 1); draw(); }
      if (e.key === 'Enter') run(sel);
      if (e.key === 'Escape') open(false);
    });
    a.on(ul, 'click', e => { const li = e.target.closest('li'); if (li) run(+li.dataset.n); });
    a.on(ul, 'pointermove', e => { const li = e.target.closest('li'); if (li && +li.dataset.n !== sel) { sel = +li.dataset.n; ul.querySelectorAll('li').forEach((x, n) => x.classList.toggle('sel', n === sel)); } });
    a.on(window, 'keydown', e => { if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k' && b.matches(':hover')) { e.preventDefault(); open(true); } });
  },
},
]);
