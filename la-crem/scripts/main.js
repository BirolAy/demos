/* =============================================================
   main.js — everything on the page EXCEPT the cake planner:
   rating numbers, "abierto ahora" pill, "lo más pedido" cards,
   reviews carousel, scroll reveal, pausing the little animations
   when they are off-screen, and the click-to-load map.
   Data comes from config.js.
   ============================================================= */

document.documentElement.classList.add("js");

/* ---------- Small helper: build an element ---------- */
function el(tag, className, text) {
  const node = document.createElement(tag);
  if (className) node.className = className;
  if (text !== undefined) node.textContent = text;
  return node;
}
// <svg><use href="#i-name"/></svg>
function icon(name, className = "icon") {
  const svg = document.createElementNS("http://www.w3.org/2000/svg", "svg");
  svg.setAttribute("class", className);
  svg.setAttribute("aria-hidden", "true");
  const use = document.createElementNS("http://www.w3.org/2000/svg", "use");
  use.setAttribute("href", `#${name}`);
  svg.append(use);
  return svg;
}

/* ---------- 1. Rating numbers ---------- */
(function fillRating() {
  const score = String(SHOP.rating.score).replace(".", ",");
  document.querySelectorAll("[data-rating-score]").forEach((n) => (n.textContent = score));
  document.querySelectorAll("[data-rating-count]").forEach((n) => (n.textContent = SHOP.rating.count));
})();

/* ---------- 2. "Abierto ahora / Cerrado" pill (uses the shop's real hours) ---------- */
(function openStatus() {
  const pill = document.querySelector("[data-status]");
  const text = document.querySelector("[data-status-text]");
  if (!pill || !text) return;
  function refresh() {
    const status = shopStatus();
    text.textContent = status.text;
    pill.classList.toggle("is-open", status.open);
  }
  refresh();
  setInterval(() => { if (!document.hidden) refresh(); }, 60000); // once a minute is plenty
})();

/* ---------- 3. "Lo más pedido" product cards ---------- */
(function products() {
  const list = document.querySelector("[data-products]");
  if (!list) return;
  SHOP.products.forEach((p) => {
    const li = el("li", "product");

    // Photo standing on a soft cream "pedestal" (the pedestal is drawn in CSS)
    const media = el("div", "product__media");
    const img = new Image();
    img.src = p.img; img.width = p.w; img.height = p.h; img.alt = p.alt;
    img.loading = "lazy"; img.decoding = "async";
    media.append(img);

    li.append(media, el("span", "pill", p.label), el("p", "product__quote", `«${p.quote}»`), el("p", "product__who", `${p.who} · reseña en Google`));
    if (p.cake) {
      // "Encargar" jumps to the planner with this cake already chosen
      const link = el("a", "product__link", "Encargar ");
      link.href = "#encargar";
      link.dataset.cake = p.cake;
      link.append(icon("i-arrow"));
      li.append(link);
    }
    list.append(li);
  });
})();

/* ---------- 4. Reviews carousel ---------- */
(function reviews() {
  const track = document.querySelector("[data-reviews]");
  if (!track) return;
  SHOP.reviews.forEach((r) => {
    const li = el("li", "review");
    const stars = el("div", "review__stars");
    stars.setAttribute("role", "img");
    stars.setAttribute("aria-label", "5 estrellas");
    for (let i = 0; i < 5; i++) stars.append(icon("i-star", "icon icon--fill"));
    const quote = el("blockquote", "", `«${r.text}»`);
    const who = el("div", "review__who");
    const nameBox = el("div", "", r.name);
    nameBox.append(el("small", "", "Reseña en Google"));
    who.append(el("span", "review__avatar", r.name[0]), nameBox);
    li.append(stars, quote, who);
    track.append(li);
  });

  // Prev / next buttons scroll by one card; disable them at the ends
  const [prev, next] = [document.querySelector('[data-rev="-1"]'), document.querySelector('[data-rev="1"]')];
  function step(dir) {
    const card = track.querySelector(".review");
    track.scrollBy({ left: dir * (card.offsetWidth + 16), behavior: "smooth" });
  }
  function updateButtons() {
    prev.disabled = track.scrollLeft < 8;
    next.disabled = track.scrollLeft + track.clientWidth >= track.scrollWidth - 8;
  }
  prev.addEventListener("click", () => step(-1));
  next.addEventListener("click", () => step(1));
  track.addEventListener("scroll", updateButtons, { passive: true });
  window.addEventListener("resize", updateButtons);
  updateButtons();
})();

/* ---------- 5. Scroll reveal ---------- */
(function reveal() {
  const items = document.querySelectorAll("[data-reveal]");
  const observer = new IntersectionObserver(
    (entries) => entries.forEach((e) => { if (e.isIntersecting) { e.target.classList.add("in"); observer.unobserve(e.target); } }),
    { rootMargin: "0px 0px -8% 0px", threshold: 0.05 }
  );
  items.forEach((i) => observer.observe(i));
})();

/* ---------- 6. Little animations only run while on screen ---------- */
(function pauseOffscreen() {
  // CSS only animates elements that have the .in-view class (bobbing characters, floating pastries, spinning badge)
  const targets = document.querySelectorAll(".chr--bob, [data-float], .badge");
  const observer = new IntersectionObserver((entries) => {
    entries.forEach((e) => e.target.classList.toggle("in-view", e.isIntersecting));
  });
  targets.forEach((t) => observer.observe(t));
})();

/* ---------- 7. Google map: only loads when you press the button ---------- */
(function map() {
  const box = document.querySelector("[data-map]");
  const button = document.querySelector("[data-map-load]");
  if (!box || !button) return;
  button.addEventListener("click", () => {
    const frame = document.createElement("iframe");
    frame.src = SHOP.mapsEmbedUrl;
    frame.title = "Mapa de Google con la ubicación de La Crem";
    frame.loading = "lazy";
    frame.referrerPolicy = "no-referrer-when-downgrade";
    box.replaceChildren(frame);
  });
})();
