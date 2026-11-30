/* =============================================================
   nav.js — loaded on EVERY page.
   1. Barber-pole menu (open / close / keyboard)
   2. Top bar turns solid when you scroll
   3. Fills phone, address, links and hours from config.js
   4. Hides the mobile "Reservar" bar near the booking form
   5. Fades sections in as they scroll into view
   ============================================================= */

document.documentElement.classList.add("js");

/* ---------- 1. Menu ---------- */
const menuBtn = document.querySelector(".menu-btn");
const drawer = document.getElementById("menu");
const backdrop = document.querySelector("[data-drawer-backdrop]");
const closeBtn = document.querySelector("[data-drawer-close]");

function openMenu() {
  drawer.inert = false;
  backdrop.hidden = false;
  void backdrop.offsetWidth; // force the browser to "see" the backdrop before fading it in
  drawer.classList.add("is-open");
  backdrop.classList.add("is-open");
  menuBtn.setAttribute("aria-expanded", "true");
  document.body.classList.add("menu-open");
  closeBtn.focus();
}

function closeMenu(returnFocus = true) {
  drawer.classList.remove("is-open");
  backdrop.classList.remove("is-open");
  menuBtn.setAttribute("aria-expanded", "false");
  document.body.classList.remove("menu-open");
  drawer.inert = true; // nothing inside can be clicked or tabbed to
  setTimeout(() => {
    if (!drawer.classList.contains("is-open")) backdrop.hidden = true;
  }, 350);
  if (returnFocus) menuBtn.focus();
}

if (menuBtn && drawer) {
  menuBtn.addEventListener("click", () => {
    drawer.classList.contains("is-open") ? closeMenu() : openMenu();
  });
  closeBtn.addEventListener("click", () => closeMenu());
  backdrop.addEventListener("click", () => closeMenu());

  // Clicking a link inside the menu closes it (important for #reservar links)
  drawer.querySelectorAll("a").forEach((link) =>
    link.addEventListener("click", () => closeMenu(false))
  );

  // Esc closes; Tab stays trapped inside the open menu
  document.addEventListener("keydown", (event) => {
    if (!drawer.classList.contains("is-open")) return;

    if (event.key === "Escape") closeMenu();

    if (event.key === "Tab") {
      const items = [...drawer.querySelectorAll("a[href], button")];
      const first = items[0];
      const last = items[items.length - 1];
      if (event.shiftKey && document.activeElement === first) {
        event.preventDefault();
        last.focus();
      } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault();
        first.focus();
      }
    }
  });
}

/* ---------- 2. Top bar background on scroll ---------- */
const topbar = document.querySelector("[data-topbar]");
function updateTopbar() {
  topbar.classList.toggle("is-scrolled", window.scrollY > 24);
}
if (topbar) {
  window.addEventListener("scroll", updateTopbar, { passive: true });
  updateTopbar();
}

/* ---------- 3. Fill shop info from config.js ---------- */
document.querySelectorAll("[data-shop-text]").forEach((el) => {
  const value = SHOP[el.dataset.shopText];
  if (value) el.textContent = value;
});

const shopLinks = { phone: SHOP.phoneLink, facebook: SHOP.facebook, maps: SHOP.mapsUrl };
document.querySelectorAll("[data-shop-href]").forEach((el) => {
  const value = shopLinks[el.dataset.shopHref];
  if (value) el.href = value;
});

// Groups days that share the same hours: "Lunes – Viernes  09:30–13:30 · 16:30–20:30"
function groupedHours() {
  const order = [1, 2, 3, 4, 5, 6, 0]; // Spanish weeks start on Monday
  const groups = [];
  for (const day of order) {
    const text = formatHours(SHOP.hours[day] || []);
    const last = groups[groups.length - 1];
    if (last && last.text === text) last.to = day;
    else groups.push({ from: day, to: day, text });
  }
  return groups.map((g) => ({
    days: g.from === g.to ? DAY_NAMES[g.from] : `${DAY_NAMES[g.from]} – ${DAY_NAMES[g.to]}`,
    text: g.text,
  }));
}

document.querySelectorAll("[data-shop-hours]").forEach((list) => {
  list.replaceChildren(
    ...groupedHours().map(({ days, text }) => {
      const li = document.createElement("li");
      const d = document.createElement("span");
      const t = document.createElement("span");
      d.textContent = days;
      t.textContent = text;
      li.append(d, t);
      return li;
    })
  );
});

document.querySelectorAll("[data-year]").forEach((el) => {
  el.textContent = new Date().getFullYear();
});

/* ---------- 4. Hide the mobile sticky bar near the form / footer ---------- */
const stickyCta = document.querySelector("[data-sticky-cta]");
if (stickyCta && "IntersectionObserver" in window) {
  const onScreen = new Set();
  const watcher = new IntersectionObserver(
    (entries) => {
      entries.forEach((e) => (e.isIntersecting ? onScreen.add(e.target) : onScreen.delete(e.target)));
      stickyCta.classList.toggle("is-hidden", onScreen.size > 0);
    },
    { threshold: 0.05 }
  );
  [document.getElementById("reservar"), document.querySelector(".footer")]
    .filter(Boolean)
    .forEach((el) => watcher.observe(el));
}

/* ---------- 5. Reveal on scroll (one after another) ---------- */
const reveals = [...document.querySelectorAll(".reveal")];

// Give each item its place in its section (0, 1, 2…) → CSS delays them 110 ms apart
document.querySelectorAll("section, footer").forEach((section) => {
  section.querySelectorAll(".reveal").forEach((el, i) => el.style.setProperty("--i", Math.min(i, 6)));
});

function finishReveal(el) {
  el.classList.add("is-visible");
  // Once it has arrived, drop the reveal classes so hover effects aren't delayed
  const delay = Number(el.style.getPropertyValue("--i") || 0) * 110;
  setTimeout(() => el.classList.remove("reveal", "is-visible"), 1000 + delay);
}

if ("IntersectionObserver" in window) {
  const revealer = new IntersectionObserver(
    (entries) => {
      entries.forEach((e) => {
        if (e.isIntersecting) {
          finishReveal(e.target);
          revealer.unobserve(e.target);
        }
      });
    },
    { threshold: 0.12 }
  );
  reveals.forEach((el) => revealer.observe(el));
} else {
  reveals.forEach(finishReveal);
}

/* ---------- 6. Scroll-linked effects ---------- */
// a) The checkered strips glide sideways, easing after the scroll (inertia).
// b) --enter (0 → 1) grows each [data-scene] section from a rounded card
//    to full width as it scrolls into view.
const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
// Phones/tablets skip the section-growing effect (CSS turns it off there too)
const lightMode = window.matchMedia("(max-width: 767px), (pointer: coarse)").matches;
const scenes = lightMode ? [] : [...document.querySelectorAll("[data-scene]")];
const strips = [...document.querySelectorAll(".checker--lg")];
const STRIP_TILE = 28; // one black + one white square = 28px, the pattern repeats after that
let stripTarget = 0;
let stripCurrent = 0;
let stripRunning = false;
let stripLast = 0;
let scrollFrame = false;

function stripFrame(now) {
  const dt = Math.min((now - stripLast) / 1000, 0.05);
  stripLast = now;
  // move a fraction of the remaining distance each frame → smooth "catch up"
  stripCurrent += (stripTarget - stripCurrent) * (1 - Math.exp(-dt * 7));
  const offset = -(stripCurrent % STRIP_TILE); // stays between 0 and -28px, loops seamlessly
  strips.forEach((strip) => strip.style.setProperty("--checker-x", offset.toFixed(2) + "px"));
  if (Math.abs(stripTarget - stripCurrent) > 0.05) {
    requestAnimationFrame(stripFrame);
  } else {
    stripRunning = false;
  }
}

function kickStrips() {
  stripTarget = window.scrollY * 0.35;
  if (!stripRunning) {
    stripRunning = true;
    stripLast = performance.now();
    requestAnimationFrame(stripFrame);
  }
}

function updateScrollEffects() {
  scrollFrame = false;
  kickStrips();
  const vh = window.innerHeight;
  scenes.forEach((scene) => {
    const top = scene.getBoundingClientRect().top;
    const progress = Math.min(Math.max((vh - top) / (vh * 0.6), 0), 1);
    scene.style.setProperty("--enter", progress.toFixed(3));
  });
}

if (!reduceMotion) {
  window.addEventListener(
    "scroll",
    () => {
      if (!scrollFrame) {
        scrollFrame = true;
        requestAnimationFrame(updateScrollEffects);
      }
    },
    { passive: true }
  );
  window.addEventListener("resize", updateScrollEffects);
  updateScrollEffects();
}
