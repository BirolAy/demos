/* =============================================================
   shop-fill.js — copies data from config.js into the page.
   Any element with data-shop-text="phone" gets the phone text,
   data-shop-href="maps" gets the Google Maps link, etc.
   Used by index.html and legal.html.
   ============================================================= */

(function () {
  // Text / link values we can fill in
  const texts = { name: SHOP.name, phone: SHOP.phone, address: SHOP.address };
  const links = { phone: SHOP.phoneLink, maps: SHOP.mapsUrl };

  document.querySelectorAll("[data-shop-text]").forEach((el) => {
    el.textContent = texts[el.dataset.shopText] ?? el.textContent;
  });
  document.querySelectorAll("[data-shop-href]").forEach((el) => {
    el.setAttribute("href", links[el.dataset.shopHref] || "#");
  });
  document.querySelectorAll("[data-year]").forEach((el) => {
    el.textContent = new Date().getFullYear();
  });

  // Opening-hours lists (table on the page, mini list in the footer)
  document.querySelectorAll("[data-shop-hours]").forEach((list) => {
    // Show Monday first, Sunday last
    [1, 2, 3, 4, 5, 6, 0].forEach((day) => {
      const li = document.createElement("li");
      li.dataset.day = day;
      const name = document.createElement("span");
      name.textContent = DAY_NAMES[day];
      const hours = document.createElement("span");
      hours.textContent = formatHours(SHOP.hours[day]);
      li.append(name, hours);
      list.append(li);
    });
    // Highlight today (in the shop's time zone)
    const today = list.querySelector(`[data-day="${shopNow().day}"]`);
    if (today) today.classList.add("is-today");
  });
})();
