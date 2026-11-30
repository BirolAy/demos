/* =============================================================
   legal.js — fills the phone, address, hours and year on legal.html
   from config.js (the same data the home page uses).
   ============================================================= */

// links: data-bar-href="phone" or "maps"
document.querySelectorAll("[data-bar-href]").forEach((a) => {
  a.href = a.dataset.barHref === "phone" ? BAR.phoneLink : BAR.mapsUrl;
});
// text: data-bar-text="phone" | "address"
document.querySelectorAll("[data-bar-text]").forEach((el) => {
  el.textContent = BAR[el.dataset.barText];
});
document.querySelectorAll("[data-year]").forEach((el) => (el.textContent = new Date().getFullYear()));

// footer hours list
const hoursList = document.querySelector("[data-footer-hours]");
if (hoursList) {
  hoursList.innerHTML = groupedHours()
    .map((g) => `<li><span>${g.label}</span><span>${g.range}</span></li>`)
    .join("");
}
