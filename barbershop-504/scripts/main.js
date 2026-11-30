/* =============================================================
   main.js — everything that moves on the page, in small pieces:
   1 fill the page from config.js · 2 menu + header · 3 scroll spy
   4 reveal on scroll · 5 hero parallax · 6 gallery colour
   7 reviews carousel · 8 contact form
   No libraries. Only transform/opacity are animated.
   ============================================================= */
(() => {
  "use strict";
  document.documentElement.classList.add("js");

  const $ = (sel, root = document) => root.querySelector(sel);
  const $$ = (sel, root = document) => [...root.querySelectorAll(sel)];

  // Tiny helper: make an element with a class and some text.
  function make(tag, className, text) {
    const node = document.createElement(tag);
    if (className) node.className = className;
    if (text !== undefined) node.textContent = text;
    return node;
  }
  const euro = (n) => n.toLocaleString("es-ES", { minimumFractionDigits: 2, maximumFractionDigits: 2 }) + " €";
  const initial = (name) => name.trim().charAt(0).toUpperCase();

  /* ---------- 1. Fill the page from SHOP (config.js) ---------- */
  const texts = {
    phone: SHOP.phone,
    address: SHOP.address,
    addressNote: SHOP.addressNote,
    googleScore: SHOP.rating.google.score,
    googleCount: SHOP.rating.google.count,
    booksyScore: SHOP.rating.booksy.score,
    booksyCount: SHOP.rating.booksy.count,
  };
  $$("[data-shop-text]").forEach((el) => { el.textContent = texts[el.dataset.shopText] ?? ""; });
  const links = { phone: SHOP.phoneLink, maps: SHOP.mapsUrl };
  $$("[data-shop-href]").forEach((el) => { el.href = links[el.dataset.shopHref]; });
  // Every "Reservar" button opens their real Booksy page in a new tab.
  $$("[data-booking]").forEach((el) => { el.href = SHOP.bookingUrl; });

  // Round initial avatars in the hero (letters, not faces)
  const avatars = $("[data-avatars]");
  if (avatars) SHOP.avatarInitials.forEach((l) => avatars.append(make("span", "", l)));

  // Price list
  const priceBox = $("[data-services]");
  if (priceBox) {
    SHOP.serviceGroups.forEach((group) => {
      const section = make("section", "price-group");
      section.append(make("h3", "price-group__title", group.title));
      group.items.forEach((item) => {
        const row = make("div", "price-row");
        row.append(make("span", "price-row__name", item.name), make("span", "price-row__time", item.time));
        const price = make("span", "price-row__price");
        if (item.from) price.append(make("small", "", "desde"));
        price.append(document.createTextNode(euro(item.price)));
        row.append(price);
        section.append(row);
      });
      priceBox.append(section);
    });
  }

  // Team cards (initials, no photos)
  const teamBox = $("[data-team]");
  if (teamBox) {
    SHOP.team.forEach((person) => {
      const li = make("li", "member");
      li.append(make("div", "member__avatar", initial(person.name)), make("h3", "member__name", person.name), make("p", "member__role", person.role));
      teamBox.append(li);
    });
  }

  // Review cards
  const carousel = $("[data-carousel]");
  if (carousel) {
    SHOP.reviews.forEach((r) => {
      const card = make("article", "review");
      const top = make("div");
      const stars = make("div", "review__stars");
      stars.setAttribute("role", "img");
      stars.setAttribute("aria-label", "5 estrellas");
      for (let i = 0; i < 5; i++) {
        const svg = document.createElementNS("http://www.w3.org/2000/svg", "svg");
        svg.setAttribute("class", "ico");
        svg.setAttribute("aria-hidden", "true");
        const use = document.createElementNS("http://www.w3.org/2000/svg", "use");
        use.setAttribute("href", "#i-star");
        svg.append(use);
        stars.append(svg);
      }
      const quote = make("blockquote", "review__text", "«" + r.text + "»");
      top.append(stars, quote);
      const who = make("div", "review__who");
      const meta = make("span", "", r.name);
      meta.append(make("small", "", "Reseña en " + r.source));
      who.append(make("i", "", initial(r.name)), meta);
      card.append(top, who);
      carousel.append(card);
    });
  }

  // Hours table + "open now" pill (uses Madrid time)
  const DAYS = ["Domingo", "Lunes", "Martes", "Miércoles", "Jueves", "Viernes", "Sábado"];
  const hoursBody = $("[data-hours]");
  const statusEl = $("[data-open-status]");
  const toMin = (hhmm) => { const [h, m] = hhmm.split(":").map(Number); return h * 60 + m; };
  function madridNow() {
    const parts = new Intl.DateTimeFormat("en-GB", { timeZone: "Europe/Madrid", weekday: "short", hour: "2-digit", minute: "2-digit", hour12: false }).formatToParts(new Date());
    const get = (t) => parts.find((p) => p.type === t).value;
    const day = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"].indexOf(get("weekday"));
    return { day, minutes: Number(get("hour")) % 24 * 60 + Number(get("minute")) };
  }
  if (hoursBody) {
    const now = madridNow();
    [1, 2, 3, 4, 5, 6, 0].forEach((d) => {
      const tr = make("tr", d === now.day ? "is-today" : "");
      const spans = SHOP.hours[d];
      const th = make("th", "", DAYS[d]); th.scope = "row";
      tr.append(th, make("td", "", spans.length ? spans.map((s) => s[0] + " – " + s[1]).join(" · ") : "Cerrado"));
      hoursBody.append(tr);
    });
    if (statusEl) {
      const open = SHOP.hours[now.day].some(([a, b]) => now.minutes >= toMin(a) && now.minutes < toMin(b));
      statusEl.textContent = open ? "Abierto ahora" : "Cerrado ahora";
      statusEl.classList.toggle("is-open", open);
    }
  }

  /* ---------- 2. Header (scrolled look) + phone menu ---------- */
  const topbar = $("[data-topbar]");
  const nav = $("[data-nav]");
  const menuBtn = $("[data-menu-btn]");
  let scrolledNow = false;
  function updateHeader() {
    const s = window.scrollY > 12;
    if (s !== scrolledNow) { scrolledNow = s; topbar.classList.toggle("is-scrolled", s); }
  }
  function setMenu(open) {
    nav.classList.toggle("is-open", open);
    menuBtn.setAttribute("aria-expanded", String(open));
    menuBtn.setAttribute("aria-label", open ? "Cerrar menú" : "Abrir menú");
  }
  menuBtn.addEventListener("click", () => setMenu(!nav.classList.contains("is-open")));
  nav.addEventListener("click", (e) => { if (e.target.closest("a")) setMenu(false); });
  document.addEventListener("keydown", (e) => { if (e.key === "Escape") setMenu(false); });
  document.addEventListener("click", (e) => { if (!e.target.closest(".navcap, .menu-btn")) setMenu(false); });

  /* ---------- 3. Scroll spy: highlight the nav item of the section in view ---------- */
  const spyLinks = $$("[data-spy]");
  const spyIO = new IntersectionObserver((entries) => {
    entries.forEach((entry) => {
      if (!entry.isIntersecting) return;
      spyLinks.forEach((a) => {
        const on = a.dataset.spy === entry.target.id;
        a.classList.toggle("is-active", on);
        if (on) a.setAttribute("aria-current", "true"); else a.removeAttribute("aria-current");
      });
    });
  }, { rootMargin: "-45% 0px -50% 0px" });
  spyLinks.forEach((a) => { const sec = document.getElementById(a.dataset.spy); if (sec) spyIO.observe(sec); });

  /* ---------- 4. Reveal on scroll ---------- */
  const revealIO = new IntersectionObserver((entries) => {
    entries.forEach((e) => { if (e.isIntersecting) { e.target.classList.add("is-in"); revealIO.unobserve(e.target); } });
  }, { rootMargin: "0px 0px -8% 0px", threshold: 0.08 });
  $$("[data-reveal]").forEach((el) => revealIO.observe(el));

  /* ---------- 5. Hero: pause the badge off-screen + floating-card parallax ---------- */
  const hero = $("[data-hero]");
  let heroVisible = true;
  new IntersectionObserver(([e]) => {
    heroVisible = e.isIntersecting;
    hero.classList.toggle("is-offscreen", !heroVisible);
  }).observe(hero);

  const floaters = $$("[data-depth]");
  const desktopMQ = matchMedia("(min-width: 1024px) and (hover: hover) and (pointer: fine)");
  const calmMQ = matchMedia("(prefers-reduced-motion: reduce)");
  let ticking = false;

  // Tilt each card a little and shift it by scroll distance × its own depth.
  function placeFloaters() {
    const y = desktopMQ.matches && !calmMQ.matches ? Math.min(window.scrollY, 900) : 0;
    floaters.forEach((el) => {
      if (!desktopMQ.matches) { el.style.transform = ""; return; }
      const dy = (y * Number(el.dataset.depth)).toFixed(1);
      el.style.transform = `translate3d(0, ${dy}px, 0) rotate(${el.dataset.rot}deg)`;
    });
  }
  function onScroll() {
    updateHeader();
    if (ticking || !heroVisible || !desktopMQ.matches || calmMQ.matches) return;
    ticking = true;
    requestAnimationFrame(() => { placeFloaters(); ticking = false; });
  }
  window.addEventListener("scroll", onScroll, { passive: true });
  desktopMQ.addEventListener("change", placeFloaters);
  placeFloaters();
  updateHeader();

  /* ---------- 6. Gallery: grayscale → colour when a photo is centred on screen (touch) ---------- */
  const shots = $$("[data-shot]");
  if (!matchMedia("(hover: hover) and (pointer: fine)").matches) {
    const shotIO = new IntersectionObserver((entries) => {
      entries.forEach((e) => e.target.classList.toggle("is-color", e.isIntersecting));
    }, { rootMargin: "-30% 0px -30% 0px" });
    shots.forEach((s) => shotIO.observe(s));
  }

  /* ---------- 7. Reviews carousel buttons (swipe works natively) ---------- */
  function scrollReviews(dir) {
    const card = $(".review", carousel);
    if (!card) return;
    carousel.scrollBy({ left: dir * (card.offsetWidth + 16), behavior: calmMQ.matches ? "auto" : "smooth" });
  }
  const prevBtn = $("[data-rev-prev]");
  const nextBtn = $("[data-rev-next]");
  prevBtn.addEventListener("click", () => scrollReviews(-1));
  nextBtn.addEventListener("click", () => scrollReviews(1));
  // Grey out an arrow when there is nothing more to see in that direction.
  function updateArrows() {
    prevBtn.disabled = carousel.scrollLeft < 8;
    nextBtn.disabled = carousel.scrollLeft > carousel.scrollWidth - carousel.clientWidth - 8;
  }
  carousel.addEventListener("scroll", updateArrows, { passive: true });
  window.addEventListener("resize", updateArrows);
  updateArrows();

  /* ---------- 8. Contact form (demo mode until the Web3Forms key is set) ---------- */
  const form = $("#contact-form");
  const status = $("[data-form-status]", form);
  const submitBtn = $("button[type=submit]", form);

  function fail(field, msg) {
    status.className = "form__status is-error";
    status.textContent = msg;
    if (field.type === "checkbox") field.closest(".switch").classList.add("is-invalid");
    else field.setAttribute("aria-invalid", "true");
    field.focus();
  }
  form.addEventListener("input", () => {
    $$("[aria-invalid]", form).forEach((f) => f.removeAttribute("aria-invalid"));
    $$(".is-invalid", form).forEach((f) => f.classList.remove("is-invalid"));
  });
  form.addEventListener("submit", async (e) => {
    e.preventDefault();
    const { name, phone, message, consent, botcheck } = form.elements;
    status.className = "form__status";
    status.textContent = "";
    if (name.value.trim().length < 2) return fail(name, "Escribe tu nombre.");
    if (phone.value.replace(/\D/g, "").length < 9) return fail(phone, "Escribe un teléfono válido para poder responderte.");
    if (message.value.trim().length < 5) return fail(message, "Cuéntanos qué necesitas.");
    if (!consent.checked) return fail(consent, "Debes aceptar la política de privacidad.");
    if (botcheck.value) { status.textContent = "¡Gracias! Te responderemos pronto."; return; } // spam bot: pretend it worked

    const body = `${message.value.trim()}\n\nNombre: ${name.value.trim()}\nTeléfono: ${phone.value.trim()}\n\n— Enviado desde la web de Barbershop 504`;
    submitBtn.disabled = true;
    try {
      const result = await sendEmail({ subject: "Mensaje desde la web de Barbershop 504", message: body, fromName: name.value.trim(), fields: { name: name.value.trim(), telefono: phone.value.trim() } });
      if (result.demo) {
        status.textContent = "Modo demostración: no se ha enviado nada. Esto es lo que llegaría a " + SHOP.email.to + ":";
        status.append(make("pre", "", body));
      } else {
        status.textContent = "¡Gracias! Te responderemos pronto.";
        form.reset();
      }
    } catch (err) {
      status.className = "form__status is-error";
      status.textContent = err.message;
    } finally {
      submitBtn.disabled = false;
    }
  });
})();
