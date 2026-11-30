/* =============================================================
   reviews.js — the Google rating box + the iPhone review carousel.
   The middle card is sharp; cards further away get blurrier,
   more transparent and a bit smaller.
   ============================================================= */

(function () {
  /* ---------- 1. Rating box (bars fill in when you scroll to them) ---------- */
  const bars = document.querySelector("[data-rating-bars]");
  const scoreEl = document.querySelector("[data-rating-score]");
  const countEl = document.querySelector("[data-rating-count]");

  if (scoreEl) scoreEl.textContent = SHOP.rating.score.toLocaleString("es-ES", { minimumFractionDigits: 1 });
  if (countEl) countEl.textContent = SHOP.rating.count;

  if (bars) {
    const rows = [5, 4, 3, 2, 1].map((stars) => {
      const li = document.createElement("li");
      li.innerHTML = `<span>${stars}</span><span class="rating__bar"><i></i></span>`;
      return li;
    });
    bars.replaceChildren(...rows);

    const fillBars = () =>
      bars.querySelectorAll("i").forEach((bar, index) => {
        bar.style.setProperty("--w", SHOP.rating.bars[5 - index] + "%");
      });

    if ("IntersectionObserver" in window) {
      const watcher = new IntersectionObserver((entries) => {
        if (entries[0].isIntersecting) {
          fillBars();
          watcher.disconnect();
        }
      });
      watcher.observe(bars);
    } else {
      fillBars();
    }
  }

  /* ---------- 2. Build the review cards ---------- */
  const list = document.querySelector("[data-reviews]");
  if (!list || !SHOP.reviews.length) return;

  const reviews = SHOP.reviews;
  const n = reviews.length;
  const STAR = '<svg class="icon"><use href="images/icons.svg#i-star"/></svg>';

  function makeCard(review, isCopy) {
    const card = document.createElement("article");
    card.className = "review box";
    if (isCopy) card.setAttribute("aria-hidden", "true"); // copies are only for the endless loop

    const head = document.createElement("div");
    head.className = "review__head";

    const avatar = document.createElement("span");
    avatar.className = "review__avatar";
    avatar.setAttribute("aria-hidden", "true");
    avatar.textContent = review.name.charAt(0);

    const who = document.createElement("div");
    const name = document.createElement("p");
    name.className = "review__name";
    name.textContent = review.name;
    const source = document.createElement("p");
    source.className = "review__source";
    source.textContent = "Reseña de Google";
    who.append(name, source);
    head.append(avatar, who);

    const stars = document.createElement("p");
    stars.className = "stars";
    stars.innerHTML = STAR.repeat(5) + '<span class="visually-hidden">5 de 5 estrellas</span>';

    const text = document.createElement("p");
    text.className = "review__text";
    text.textContent = `“${review.text}”`; // textContent = safe, even if a review contains < or >

    card.append(head, stars, text);
    return card;
  }

  // 3 copies of the reviews: [copy][REAL][copy]. We always sit in the middle
  // copy, and when you scroll into a side copy we jump back invisibly → endless loop.
  for (let copy = 0; copy < 3; copy++) {
    reviews.forEach((review) => list.append(makeCard(review, copy !== 1)));
  }
  const cards = [...list.querySelectorAll(".review")];

  /* ---------- 3. Position helpers ---------- */
  // scrollTop that puts this card exactly in the middle of the phone
  const centerOf = (card) => card.offsetTop + card.offsetHeight / 2 - list.clientHeight / 2;

  function currentIndex() {
    const middle = list.scrollTop + list.clientHeight / 2;
    let best = 0;
    let bestDistance = Infinity;
    cards.forEach((card, i) => {
      const distance = Math.abs(card.offsetTop + card.offsetHeight / 2 - middle);
      if (distance < bestDistance) {
        bestDistance = distance;
        best = i;
      }
    });
    return best;
  }

  // Where we're scrolling TO. While a smooth scroll is still moving, the card
  // "in the middle" is still the old one, so quick double clicks step from here.
  let target = null;

  // Our own slow, smooth scroll (the browser's built-in one was too fast).
  // easeInOutCubic: starts gently, speeds up, then settles softly.
  const ease = (t) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);
  const DURATION = window.matchMedia("(prefers-reduced-motion: reduce)").matches ? 0 : 1100; // ms
  let animation = 0;
  let animating = false;

  function animateTo(top) {
    cancelAnimationFrame(animation);
    const start = list.scrollTop;
    const distance = top - start;
    const startTime = performance.now();
    animating = true;
    list.classList.add("is-animating"); // turns snapping off while we move it ourselves

    const tick = (now) => {
      const t = DURATION ? Math.min((now - startTime) / DURATION, 1) : 1;
      list.scrollTop = start + distance * ease(t);
      if (t < 1) {
        animation = requestAnimationFrame(tick);
      } else {
        animating = false;
        list.classList.remove("is-animating");
        recenter();
      }
    };
    animation = requestAnimationFrame(tick);
  }

  function goTo(index, smooth = true) {
    const safe = Math.max(0, Math.min(cards.length - 1, index));
    if (smooth) {
      target = safe;
      animateTo(centerOf(cards[safe]));
    } else {
      target = null;
      list.scrollTop = centerOf(cards[safe]);
    }
  }

  /* ---------- 4. Soft blur / fade / shrink by distance from the middle ---------- */
  const noBlur = window.matchMedia("(max-width: 767px), (pointer: coarse)").matches;
  function paint() {
    const middle = list.scrollTop + list.clientHeight / 2;
    const slot = list.clientHeight / 3; // roughly one card's "space"
    cards.forEach((card) => {
      const raw = Math.abs(card.offsetTop + card.offsetHeight / 2 - middle) / slot;
      const d = Math.min(raw, 1.6); // 0 = centre, ~1 = neighbour
      // light blur on computers; none on phones (blur is expensive to redraw while scrolling)
      card.style.setProperty("--b", noBlur ? "0px" : (d * 1.1).toFixed(2) + "px");
      card.style.setProperty("--o", (1 - d * 0.32).toFixed(3));
      card.style.setProperty("--s", (1 - d * 0.06).toFixed(3));
    });
  }

  // Jump back into the middle copy once scrolling stops
  function recenter() {
    if (animating) return; // never interrupt our own animation
    target = null;
    const i = currentIndex();
    if (i < n || i >= n * 2) goTo((i % n) + n, false);
  }

  // Modern browsers fire "scrollend" exactly when scrolling (and snapping) stops.
  // Older ones don't, so there we wait for 180 ms without any scroll events.
  const hasScrollEnd = "onscrollend" in window;
  let frameRequested = false;
  let settleTimer;
  list.addEventListener(
    "scroll",
    () => {
      if (!frameRequested) {
        frameRequested = true;
        requestAnimationFrame(() => {
          paint();
          frameRequested = false;
        });
      }
      if (!hasScrollEnd) {
        clearTimeout(settleTimer);
        settleTimer = setTimeout(recenter, 180);
      }
    },
    { passive: true }
  );
  if (hasScrollEnd) list.addEventListener("scrollend", recenter);

  /* ---------- 5. Controls: arrows, keyboard ---------- */
  const prevBtn = document.querySelector("[data-reviews-prev]");
  const nextBtn = document.querySelector("[data-reviews-next]");
  const step = (dir) => {
    goTo((target ?? currentIndex()) + dir);
    restartAutoplay();
  };
  prevBtn?.addEventListener("click", () => step(-1));
  nextBtn?.addEventListener("click", () => step(1));

  list.addEventListener("keydown", (event) => {
    if (event.key === "ArrowDown") {
      event.preventDefault();
      step(1);
    } else if (event.key === "ArrowUp") {
      event.preventDefault();
      step(-1);
    }
  });

  /* ---------- 6. Autoplay (pauses on hover/focus/off-screen; off for reduced motion) ---------- */
  const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const wrap = list.closest(".phone-wrap");
  let timer = null;
  let paused = false;
  let onScreen = false;

  function restartAutoplay() {
    clearInterval(timer);
    if (reduceMotion) return;
    timer = setInterval(() => {
      if (!paused && onScreen && !document.hidden) goTo((target ?? currentIndex()) + 1);
    }, 5500);
  }

  wrap.addEventListener("pointerenter", () => (paused = true));
  wrap.addEventListener("pointerleave", () => (paused = false));
  wrap.addEventListener("focusin", () => (paused = true));
  wrap.addEventListener("focusout", () => (paused = false));
  list.addEventListener("touchstart", () => (paused = true), { passive: true });
  list.addEventListener("touchend", () => setTimeout(() => (paused = false), 3000), { passive: true });

  if ("IntersectionObserver" in window) {
    new IntersectionObserver((entries) => (onScreen = entries[0].isIntersecting), { threshold: 0.4 }).observe(list);
  } else {
    onScreen = true;
  }

  /* ---------- 7. Start ---------- */
  function setup() {
    goTo(n, false); // first real review in the middle
    paint();
  }
  setup();
  restartAutoplay();

  // Fonts change card heights when they finish loading, and so does resizing
  document.fonts?.ready.then(setup);
  let resizeTimer;
  window.addEventListener("resize", () => {
    clearTimeout(resizeTimer);
    resizeTimer = setTimeout(() => {
      goTo(currentIndex(), false);
      paint();
    }, 150);
  });
})();
