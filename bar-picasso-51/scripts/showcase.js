/* =============================================================
   showcase.js — "La carta": a full-width colour-switching showcase.
   When you change dish:
     - the background colour crossfades,
     - the old round photo rolls away and the new one spins in with
       a springy overshoot,
     - the giant word's letters rise in one after another.
   Controls: arrows, thumbnails, drag/swipe, keyboard arrows and a
   gentle autoplay driven by a thin gold progress bar. Autoplay pauses
   on hover, while dragging, off-screen, in a hidden tab, with the
   pause button, and never runs with "reduced motion".
   Only transform and opacity are animated.
   ============================================================= */

(function () {
  const root = document.querySelector("[data-show]");
  if (!root || typeof BAR === "undefined") return;

  const items = BAR.menu;
  const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  // grab the empty containers from index.html
  const $ = (sel) => root.querySelector(sel);
  const bgBox = $("[data-show-bgs]");
  const wordBox = $("[data-show-words]");
  const imgBox = $("[data-show-imgs]");
  const leftBox = $("[data-show-left]");
  const rightBox = $("[data-show-right]");
  const thumbBox = $("[data-show-thumbs]");
  const countEl = $("[data-show-count]");
  const pauseBtn = $("[data-show-pause]");
  const visual = $("[data-show-visual]");
  const bar = $("[data-show-bar]");
  const fill = bar.firstElementChild;

  /* ---------- Build the pieces (one of each per dish) ---------- */
  const bgs = [], words = [], imgs = [], lefts = [], rights = [], thumbs = [];
  let current = 0;

  items.forEach((item, i) => {
    const bg = document.createElement("div");
    bg.className = "show__bg";
    bg.style.background = item.bg;
    bgBox.appendChild(bg); bgs.push(bg);

    // the giant word, split into letters so they can rise one by one
    const word = document.createElement("div");
    word.className = "show__word";
    word.style.color = item.wordInk;
    const inner = document.createElement("span");
    inner.className = "show__wordin";
    [...item.word].forEach((letter, n) => {
      const ch = document.createElement("span");
      ch.className = "ch";
      ch.style.setProperty("--i", n);
      ch.textContent = letter;
      inner.appendChild(ch);
    });
    word.appendChild(inner);
    wordBox.appendChild(word); words.push(word);

    const fig = document.createElement("div");
    fig.className = "show__img";
    fig.setAttribute("aria-hidden", "true");
    const img = document.createElement("img");
    img.src = item.img; img.alt = item.alt; img.width = 900; img.height = 900;
    img.loading = "lazy"; img.decoding = "async"; img.draggable = false;
    fig.appendChild(img);
    imgBox.appendChild(fig); imgs.push(fig);

    const left = document.createElement("div");
    left.className = "show__panel";
    left.style.color = item.ink;
    left.innerHTML = '<h3 class="show__title"></h3><p class="show__text"></p>';
    left.children[0].textContent = item.title;
    left.children[1].textContent = item.text;
    leftBox.appendChild(left); lefts.push(left);

    const right = document.createElement("div");
    right.className = "show__panel";
    right.style.color = item.ink;
    right.innerHTML = '<p class="show__note"></p>';
    right.firstChild.textContent = item.note;
    rightBox.appendChild(right); rights.push(right);

    const thumb = document.createElement("button");
    thumb.type = "button"; thumb.className = "show__thumb";
    thumb.setAttribute("aria-label", item.title);
    thumb.innerHTML = '<img width="220" height="220" alt="" loading="lazy" decoding="async">';
    thumb.firstChild.src = item.thumb;
    thumb.addEventListener("click", () => { if (i !== current) go(i, i > current ? 1 : -1); });
    thumbBox.appendChild(thumb); thumbs.push(thumb);
  });

  /* ---------- Jump an element to its waiting side (no animation), then animate it in ---------- */
  function enter(el, waiting) {
    el.classList.add("no-anim");
    el.classList.remove("is-before", "is-after", "is-active");
    el.classList.add(waiting);
    void el.offsetWidth; // force the browser to apply it before we animate
    el.classList.remove("no-anim", waiting);
    el.classList.add("is-active");
  }

  /* ---------- Switch to dish `next` (dir: 1 = forward, -1 = back) ---------- */
  function go(next, dir) {
    const old = current;
    const waiting = dir > 0 ? "is-after" : "is-before"; // where things wait before coming in
    const leaving = dir > 0 ? "is-before" : "is-after"; // where the old one goes out

    [words, imgs].forEach((list) => {
      list.forEach((el, k) => {
        if (k === next) enter(el, waiting);
        else if (k === old && old !== next && root.dataset.ready) {
          el.classList.remove("is-active", "is-before", "is-after");
          el.classList.add(leaving);
        } else if (!el.classList.contains(waiting) && !el.classList.contains(leaving)) {
          el.classList.remove("is-active", "is-before", "is-after");
          el.classList.add(waiting);
        }
      });
    });

    [lefts, rights].forEach((list) =>
      list.forEach((el, k) => {
        el.classList.toggle("is-active", k === next);
        el.setAttribute("aria-hidden", k === next ? "false" : "true");
      })
    );
    bgs.forEach((el, k) => el.classList.toggle("is-active", k === next));
    thumbs.forEach((el, k) => el.setAttribute("aria-current", k === next ? "true" : "false"));

    // shared controls (arrows, counter, thumbnail ring, progress bar) follow the dish colour
    const it = items[next];
    root.style.setProperty("--show-ink", it.ink);
    root.style.setProperty("--show-bg", it.bg);
    root.style.setProperty("--show-ring", it.ring);
    root.style.setProperty("--show-star", it.star);
    countEl.textContent = String(next + 1).padStart(2, "0") + "/" + String(items.length).padStart(2, "0");

    // replay the little shadow "squash" under the photo
    root.classList.remove("is-tick"); void root.offsetWidth; root.classList.add("is-tick");

    current = next;
    root.dataset.ready = "1";
    restartBar();
  }

  const step = (dir) => go((current + dir + items.length) % items.length, dir);

  /* ---------- Giant words: shrink one if it would be wider than the screen ---------- */
  function fitShowWords() {
    const room = wordBox.clientWidth;
    if (!room) return;
    const base = Math.min(room * 0.2, 300);
    words.forEach((w) => {
      w.style.fontSize = base + "px";
      const width = w.firstChild.offsetWidth;
      if (width > room * 0.94) w.style.fontSize = Math.floor((base * room * 0.94) / width) + "px";
    });
  }

  /* ---------- Autoplay: the gold bar fills up, then the next dish comes in ---------- */
  let userPaused = false, hovering = false, visible = false, focusIn = false, dragging = false;
  const canPlay = () => !reduce && !userPaused && !hovering && !focusIn && !dragging && visible && !document.hidden;
  function applyPlay() {
    fill.style.animationPlayState = canPlay() ? "running" : "paused";
    // screen readers: announce the dish only when it was chosen on purpose, not on every automatic change
    leftBox.setAttribute("aria-live", canPlay() ? "off" : "polite");
  }
  function restartBar() {
    bar.classList.remove("run"); void bar.offsetWidth;
    if (!reduce) bar.classList.add("run");
    applyPlay();
  }
  fill.addEventListener("animationend", () => step(1));

  /* ---------- Wire up the controls ---------- */
  $("[data-show-next]").addEventListener("click", () => step(1));
  $("[data-show-prev]").addEventListener("click", () => step(-1));

  if (reduce) pauseBtn.hidden = true;
  pauseBtn.addEventListener("click", () => {
    userPaused = !userPaused;
    pauseBtn.setAttribute("aria-pressed", String(userPaused));
    pauseBtn.setAttribute("aria-label", userPaused ? "Reanudar el cambio automático" : "Pausar el cambio automático");
    applyPlay();
  });

  root.addEventListener("pointerenter", (e) => { if (e.pointerType === "mouse") { hovering = true; applyPlay(); } });
  root.addEventListener("pointerleave", () => { hovering = false; applyPlay(); });
  root.addEventListener("focusin", () => { focusIn = true; applyPlay(); });
  root.addEventListener("focusout", () => { focusIn = false; applyPlay(); });
  document.addEventListener("visibilitychange", applyPlay);

  // arrow keys while focus is inside the showcase
  root.addEventListener("keydown", (e) => {
    if (e.key === "ArrowRight") step(1);
    if (e.key === "ArrowLeft") step(-1);
  });

  /* ---------- Drag / swipe: the photo follows your finger, then springs back or changes dish ---------- */
  let sx = 0, sy = 0, axis = null, pid = null, captured = false, dragEl = null;
  visual.addEventListener("pointerdown", (e) => {
    if (e.pointerType === "mouse" && e.button !== 0) return;
    dragging = true; sx = e.clientX; sy = e.clientY; axis = null; pid = e.pointerId; captured = false;
    dragEl = imgs[current]; applyPlay();
  });
  visual.addEventListener("pointermove", (e) => {
    if (!dragging) return;
    const dx = e.clientX - sx, dy = e.clientY - sy;
    if (!axis) {
      if (Math.abs(dx) < 8 && Math.abs(dy) < 8) return;
      axis = Math.abs(dx) > Math.abs(dy) ? "x" : "y";
    }
    if (axis === "y") { endDrag(0); return; } // a vertical move = the person is scrolling the page
    if (!captured) { try { visual.setPointerCapture(pid); } catch (err) { /* ignore */ } captured = true; }
    dragEl.style.transition = "none";
    dragEl.style.transform = `translateX(${dx * 0.55}px) rotate(${dx * 0.2}deg)`;
  });
  function endDrag(dx) {
    if (!dragging) return;
    dragging = false;
    if (dragEl) { dragEl.style.transition = ""; dragEl.style.transform = ""; }
    if (Math.abs(dx) > 70) step(dx < 0 ? 1 : -1);
    applyPlay();
  }
  visual.addEventListener("pointerup", (e) => endDrag(axis === "x" ? e.clientX - sx : 0));
  visual.addEventListener("pointercancel", () => endDrag(0));

  /* ---------- Visibility: autoplay (and star twinkle) only while on screen; load photos a bit before ---------- */
  let introduced = false;
  if ("IntersectionObserver" in window) {
    new IntersectionObserver((es) => {
      visible = es[0].isIntersecting;
      root.classList.toggle("is-live", visible);
      // the first time it scrolls into view, play the entrance (photo spins in, letters rise)
      if (visible && !introduced) { introduced = true; enter(words[current], "is-after"); enter(imgs[current], "is-after"); }
      applyPlay();
    }, { threshold: 0.3 }).observe(root);
    const preload = new IntersectionObserver((es) => {
      if (es[0].isIntersecting) {
        root.querySelectorAll("img[loading=lazy]").forEach((im) => (im.loading = "eager"));
        preload.disconnect();
      }
    }, { rootMargin: "900px 0px" });
    preload.observe(root);
  } else {
    visible = true; introduced = true;
  }

  /* ---------- Start on the first dish ---------- */
  go(0, 1);
  fitShowWords();
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(fitShowWords);
  let raf = 0;
  window.addEventListener("resize", () => { cancelAnimationFrame(raf); raf = requestAnimationFrame(fitShowWords); });

  // lets the top-bar "Desayunos" link and the dish cards jump straight to a slide
  window.PicassoShow = {
    goTo(id) {
      const k = items.findIndex((it) => it.id === id);
      if (k >= 0 && k !== current) go(k, k > current ? 1 : -1);
    },
  };
})();
