/* =============================================================
   main.js — everything on the page except the hero plates
   (plates.js) and the carta showcase (showcase.js):
   fills the page from config.js, the 3 dish cards, menu button,
   scroll reveals, hours, reviews carousel and the contact form.
   ============================================================= */

const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
const isTouch = window.matchMedia("(max-width: 767px), (pointer: coarse)").matches;

// Small helper: escape text before putting it into HTML
function esc(text) {
  return String(text).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
}

/* ---------- 1. Fill the page from config.js ---------- */
function fillFromConfig() {
  // links: data-bar-href="phone" or "maps"
  document.querySelectorAll("[data-bar-href]").forEach((a) => {
    a.href = a.dataset.barHref === "phone" ? BAR.phoneLink : BAR.mapsUrl;
  });
  // text: data-bar-text="phone" | "address" | "area"
  document.querySelectorAll("[data-bar-text]").forEach((el) => {
    el.textContent = BAR[el.dataset.barText];
  });
  document.querySelectorAll("[data-rating]").forEach((el) => (el.textContent = BAR.rating.score));
  document.querySelectorAll("[data-rating-count]").forEach((el) => (el.textContent = BAR.rating.count));
  document.querySelectorAll("[data-price]").forEach((el) => (el.textContent = BAR.priceRange));
  document.querySelectorAll("[data-year]").forEach((el) => (el.textContent = new Date().getFullYear()));
}

/* ---------- 2. Opening hours table + "abierto ahora" ---------- */
function renderHours() {
  const today = new Date().getDay();
  const groups = groupedHours();

  const list = document.querySelector("[data-hours]");
  if (list) {
    list.innerHTML = groups
      .map((g) => `<li class="${g.days.includes(today) ? "is-today" : ""}"><span>${esc(g.label)}</span><span>${esc(g.range.replace("–", " – "))}</span></li>`)
      .join("");
  }
  const foot = document.querySelector("[data-footer-hours]");
  if (foot) {
    foot.innerHTML = groups.map((g) => `<li><span>${esc(g.label)}</span><span>${esc(g.range)}</span></li>`).join("");
  }

  const open = document.querySelector("[data-open]");
  if (open) {
    const now = isOpenNow();
    open.classList.toggle("is-open", now);
    open.querySelector("span").textContent = now ? "Abierto ahora" : "Cerrado ahora";
  }
}

/* ---------- 3. Reviews carousel (snap scroll) ---------- */
function renderReviews() {
  const track = document.querySelector("[data-carousel]");
  if (!track) return;
  const stars = Array.from({ length: 5 }, () => '<svg class="star" aria-hidden="true"><use href="#i-star"/></svg>').join("");
  track.innerHTML = BAR.reviews
    .map(
      (r) => `
    <article class="review">
      <div class="review__top">
        <span class="review__score" aria-hidden="true">5</span>
        <span class="review__stars" role="img" aria-label="5 de 5 estrellas">${stars}</span>
      </div>
      <p class="review__text">«${esc(r.text)}»</p>
      <p class="review__who"><span class="review__av" aria-hidden="true">${esc(r.name.charAt(0))}</span>${esc(r.name)}</p>
    </article>`
    )
    .join("");

  // arrow buttons scroll one card at a time
  const step = () => (track.querySelector(".review")?.offsetWidth || 320) + 16;
  const behavior = reduceMotion ? "auto" : "smooth";
  document.querySelector("[data-car-prev]").addEventListener("click", () => track.scrollBy({ left: -step(), behavior }));
  document.querySelector("[data-car-next]").addEventListener("click", () => track.scrollBy({ left: step(), behavior }));
}

/* ---------- 3b. The 3 dish cards under the dark band ---------- */
function renderCards() {
  const box = document.querySelector("[data-cards]");
  if (!box) return;
  box.innerHTML = BAR.cards
    .map((c, i) => {
      const chips = c.chips
        .map((x) => `<li><svg viewBox="0 0 24 24" aria-hidden="true"><use href="#i-${esc(x.icon)}"/></svg>${esc(x.label)}</li>`)
        .join("");
      const btn = { cherry: "", mustard: "btn--mustard", green: "btn--green" }[c.color] || "";
      return `
    <div class="cards__item rv" style="--d:${i * 0.1}s"><article class="dish dish--${esc(c.color)}">
      <div class="dish__top">
        <div class="dish__plate"><img src="${esc(c.img)}" width="900" height="900" loading="lazy" decoding="async" alt="${esc(c.alt)}"></div>
      </div>
      <div class="dish__body">
        <span class="dish__tag">${esc(c.tag)}</span>
        <h3 class="dish__name">${esc(c.title)}</h3>
        <p class="dish__price">Precio en barra</p>
        <ul class="dish__chips">${chips}</ul>
        <a class="btn btn--sm dish__btn ${btn}" href="#carta" data-goto="${esc(c.goto)}">Ver en la carta</a>
      </div>
    </article></div>`;
    })
    .join("");
}

/* ---------- 4. Top bar: mobile menu button ---------- */
function initMenu() {
  const bar = document.querySelector("[data-topbar]");
  const btn = document.querySelector("[data-menu]");
  if (!bar || !btn) return;
  const setOpen = (open) => {
    bar.classList.toggle("is-open", open);
    btn.setAttribute("aria-expanded", String(open));
    btn.setAttribute("aria-label", open ? "Cerrar menú" : "Abrir menú");
  };
  btn.addEventListener("click", () => setOpen(!bar.classList.contains("is-open")));
  bar.querySelectorAll(".nav a").forEach((a) => a.addEventListener("click", () => setOpen(false)));
  document.addEventListener("keydown", (e) => { if (e.key === "Escape") setOpen(false); });

  // shadow under the bar once the page has scrolled
  const onScroll = () => bar.classList.toggle("is-scrolled", window.scrollY > 8);
  onScroll();
  window.addEventListener("scroll", onScroll, { passive: true });

  // "Desayunos" and the card buttons jump to the carta and show that slide (works for cards added later too)
  document.addEventListener("click", (e) => {
    const a = e.target.closest("[data-goto]");
    if (a && window.PicassoShow) window.PicassoShow.goTo(a.dataset.goto);
  });
}

/* ---------- 5. Scroll reveals + star twinkle only while the hero is on screen ---------- */
function initReveal() {
  const items = document.querySelectorAll(".rv");
  if (!("IntersectionObserver" in window)) { items.forEach((el) => el.classList.add("in")); return; }
  const io = new IntersectionObserver((entries) => {
    entries.forEach((e) => { if (e.isIntersecting) { e.target.classList.add("in"); io.unobserve(e.target); } });
  }, { threshold: 0.12, rootMargin: "0px 0px -6% 0px" });
  items.forEach((el) => io.observe(el));

  const hero = document.querySelector("[data-hero]");
  if (hero && !isTouch && !reduceMotion) {
    new IntersectionObserver((es) => hero.classList.toggle("is-live", es[0].isIntersecting)).observe(hero);
  }
}

/* ---------- 6. Contact form (demo mode until a Web3Forms key exists) ---------- */
function initForm() {
  const form = document.getElementById("contact-form");
  if (!form) return;
  const btn = form.querySelector("[data-submit]");
  const label = form.querySelector("[data-submit-label]");
  const status = form.querySelector("[data-status]");
  const demo = form.querySelector("[data-demo]");
  const wait = (ms) => new Promise((r) => setTimeout(r, ms));

  // set / clear the red error state of one field
  const flag = (box, bad) => {
    box.classList.toggle("is-invalid", bad);
    const input = box.querySelector("input, textarea");
    const err = box.querySelector(".field__err");
    if (input) input.setAttribute("aria-invalid", String(bad));
    if (input && err) {
      if (!err.id) err.id = "err-" + input.id;
      if (bad) input.setAttribute("aria-describedby", err.id); else input.removeAttribute("aria-describedby");
    }
  };

  // returns true when everything is filled in correctly
  function validate() {
    const name = form.elements.name.value.trim();
    const phone = form.elements.phone.value.replace(/\D/g, "");
    const msg = form.elements.message.value.trim();
    const fields = form.querySelectorAll("[data-field]");
    const checks = [name.length >= 2, phone.length >= 9, msg.length >= 5];
    fields.forEach((f, i) => flag(f, !checks[i]));
    const consentOk = form.elements.consent.checked;
    flag(form.querySelector(".switch"), !consentOk);
    form.elements.consent.setAttribute("aria-invalid", String(!consentOk));
    return checks.every(Boolean) && consentOk;
  }

  // clear the red state as soon as the person fixes something
  form.addEventListener("input", () => {
    form.querySelectorAll(".is-invalid").forEach((el) => el.classList.remove("is-invalid"));
    form.querySelectorAll("[aria-invalid=true]").forEach((el) => { el.setAttribute("aria-invalid", "false"); el.removeAttribute("aria-describedby"); });
  });
  form.elements.consent.addEventListener("change", () => form.querySelector(".switch").classList.remove("is-invalid"));

  form.addEventListener("submit", async (e) => {
    e.preventDefault();
    if (btn.dataset.state === "loading") return;
    status.textContent = ""; status.classList.remove("is-error"); demo.classList.remove("is-shown");

    if (!validate()) {
      status.textContent = "Revisa los campos marcados.";
      status.classList.add("is-error");
      const firstBad = form.querySelector("[aria-invalid=true]");
      if (firstBad) firstBad.focus(); // take the visitor straight to what needs fixing
      return;
    }

    const data = {
      name: form.elements.name.value.trim(),
      phone: form.elements.phone.value.trim(),
      message: form.elements.message.value.trim(),
    };

    // button icon: dots -> spinner
    btn.dataset.state = "loading"; btn.disabled = true; label.textContent = "Enviando…";

    try {
      // honeypot: a real person never fills the hidden field, so we silently skip sending
      const isBot = form.elements.website.value !== "";
      const [result] = await Promise.all([
        isBot
          ? Promise.resolve({ demo: false })
          : sendEmail({
              subject: "Encargo / reserva de grupo · Bar Picasso 51",
              fromName: data.name,
              message: `Nombre: ${data.name}\nTeléfono: ${data.phone}\n\n${data.message}`,
              fields: { name: data.name, phone: data.phone },
            }),
        wait(1100),
      ]);

      // spinner -> check
      btn.dataset.state = "done"; label.textContent = "Enviado";
      if (result.demo) {
        status.textContent = "Modo demo: no se ha enviado nada todavía.";
        demo.innerHTML = `<strong>Esto es lo que se enviaría a ${esc(BAR.email.to)}</strong>Asunto: Encargo / reserva de grupo · Bar Picasso 51\nNombre: ${esc(data.name)}\nTeléfono: ${esc(data.phone)}\nMensaje: ${esc(data.message)}`;
        demo.classList.add("is-shown");
      } else {
        status.textContent = "¡Recibido! Te llamamos en cuanto lo veamos.";
      }
      form.reset();
      await wait(2600);
    } catch (err) {
      status.textContent = err.message || "No se pudo enviar. Llámanos por teléfono.";
      status.classList.add("is-error");
    } finally {
      btn.dataset.state = "idle"; btn.disabled = false; label.textContent = "Enviar";
    }
  });
}

/* ---------- Start everything ---------- */
fillFromConfig();
renderHours();
renderReviews();
renderCards();
initMenu();
initReveal();
initForm();
