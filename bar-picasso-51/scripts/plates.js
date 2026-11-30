/* =============================================================
   plates.js — the row of round plates under the big title.
   The plate in the middle is big, the others sit beside it and
   get cut off by the card edge. Arrows, dots, clicking a side
   plate, swipe and arrow keys all move the row; it also moves
   gently by itself (pauses on hover, off-screen, hidden tab or
   when the visitor prefers reduced motion).
   Only transform and opacity are animated (see home.css).
   ============================================================= */

(function () {
  const root = document.querySelector("[data-plates]");
  if (!root || typeof BAR === "undefined") return;

  const items = BAR.menu;
  const n = items.length;
  const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const AUTOPLAY_MS = 4200;

  const track = root.querySelector("[data-plates-track]");
  const cap = document.querySelector("[data-plates-cap]");
  const dotBox = document.querySelector("[data-plates-dots]");

  let current = 0;
  const plates = [];
  const dots = [];

  /* ---------- Build one plate + one dot per dish ---------- */
  items.forEach((item, i) => {
    const plate = document.createElement("figure");
    plate.className = "plate";
    plate._k = null; // remembers where it was, to spot the "jump round the back"
    const inner = document.createElement("div");
    inner.className = "plate__in";
    const img = document.createElement("img");
    img.src = item.img; img.alt = item.alt; img.width = 900; img.height = 900;
    img.decoding = "async"; img.draggable = false;
    // the first plates are needed straight away; the plate hiding at the back can wait
    if (i === 0) img.setAttribute("fetchpriority", "high");
    if (i === 3) img.loading = "lazy";
    inner.appendChild(img);
    plate.appendChild(inner);
    plate.addEventListener("click", () => { if (i !== current && !moved) { goTo(i); userMoved(); } });
    track.appendChild(plate);
    plates.push(plate);

    const dot = document.createElement("button");
    dot.type = "button"; dot.className = "plates__dot";
    dot.setAttribute("aria-label", item.title);
    dot.addEventListener("click", () => goTo(i));
    dotBox.appendChild(dot);
    dots.push(dot);
  });

  /* ---------- Put one plate at distance k from the centre (animated or not) ---------- */
  function place(plate, k, animate) {
    if (!animate) { plate.classList.add("no-anim"); void plate.offsetWidth; }
    plate._k = k;
    plate.style.setProperty("--k", k);
    plate.dataset.d = Math.min(Math.abs(k), 3);
    plate.classList.toggle("is-c", k === 0);
    plate.setAttribute("aria-hidden", k === 0 ? "false" : "true");
    if (!animate) { void plate.offsetWidth; plate.classList.remove("no-anim"); }
  }

  /* ---------- Move the whole row. dir = 1 (forward), -1 (back) or 0 (a long jump) ---------- */
  function layout(dir) {
    plates.forEach((plate, i) => {
      if (plate._pending != null) { clearTimeout(plate._pending); plate._pending = null; place(plate, plate._final, false); }
      let k = (((i - current) % n) + n) % n;
      if (k > n / 2) k -= n; // e.g. 5 becomes -1, so the row loops forever
      const first = plate._k === null;
      const wrapped = !first && Math.abs(k - plate._k) > n / 2;
      if (first) place(plate, k, false);
      else if (!wrapped) place(plate, k, true);
      else if (dir === 1) {
        // leaves through the left edge (fades out), then secretly hops to the right side
        plate._final = k;
        place(plate, plate._k - 1, true);
        plate._pending = setTimeout(() => { plate._pending = null; place(plate, k, false); }, 520);
      } else if (dir === -1) {
        // secretly waits on the left, then rolls in
        place(plate, k - 1, false);
        place(plate, k, true);
      } else place(plate, k, false);
    });
    dots.forEach((d, i) => d.setAttribute("aria-current", i === current ? "true" : "false"));
    cap.textContent = items[current].title;
  }

  function goTo(i) {
    const next = ((i % n) + n) % n;
    let diff = (((next - current) % n) + n) % n;
    if (diff > n / 2) diff -= n;
    current = next;
    layout(Math.abs(diff) === 1 ? diff : 0);
  }
  const step = (dir) => goTo(current + dir);

  /* ---------- Autoplay (only when it makes sense) ---------- */
  let timer = null, hovering = false, visible = false, focusIn = false;
  const canPlay = () => !reduce && !hovering && !focusIn && visible && !document.hidden;
  let stopped = false; // once the visitor uses the carousel themselves, it stops moving on its own
  function restart() {
    clearInterval(timer); timer = null;
    if (canPlay() && !stopped) timer = setInterval(() => step(1), AUTOPLAY_MS);
    cap.setAttribute("aria-live", timer ? "off" : "polite");
  }
  const userMoved = () => { stopped = true; restart(); };

  /* ---------- Controls ---------- */
  root.querySelector("[data-plates-prev]").addEventListener("click", () => { step(-1); userMoved(); });
  root.querySelector("[data-plates-next]").addEventListener("click", () => { step(1); userMoved(); });
  dotBox.addEventListener("click", userMoved);

  root.addEventListener("pointerenter", (e) => { if (e.pointerType === "mouse") { hovering = true; restart(); } });
  root.addEventListener("pointerleave", () => { hovering = false; restart(); });
  root.addEventListener("focusin", () => { focusIn = true; restart(); });
  root.addEventListener("focusout", () => { focusIn = false; restart(); });
  document.addEventListener("visibilitychange", restart);

  root.addEventListener("keydown", (e) => {
    if (e.key === "ArrowRight") { step(1); userMoved(); }
    if (e.key === "ArrowLeft") { step(-1); userMoved(); }
  });

  // swipe / drag: a mostly-horizontal move changes the plate
  let startX = 0, startY = 0, tracking = false, moved = false;
  root.addEventListener("pointerdown", (e) => {
    if (e.target.closest("button")) return;
    tracking = true; moved = false; startX = e.clientX; startY = e.clientY;
  });
  root.addEventListener("pointermove", (e) => {
    if (tracking && Math.abs(e.clientX - startX) > 8) moved = true;
  });
  root.addEventListener("pointerup", (e) => {
    if (!tracking) return;
    tracking = false;
    const dx = e.clientX - startX, dy = e.clientY - startY;
    if (Math.abs(dx) > 45 && Math.abs(dx) > Math.abs(dy) * 1.3) { step(dx < 0 ? 1 : -1); userMoved(); }
    setTimeout(() => (moved = false), 0);
  });
  root.addEventListener("pointercancel", () => { tracking = false; moved = false; });

  // autoplay only while the hero is on screen
  if ("IntersectionObserver" in window) {
    new IntersectionObserver((es) => { visible = es[0].isIntersecting; restart(); }, { threshold: 0.2 }).observe(root);
  }

  layout(0);
})();
