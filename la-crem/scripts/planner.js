/* =============================================================
   planner.js — the "Encarga tu tarta" planner.
   Four steps: 1 cake · 2 size (+ message) · 3 pickup day/time · 4 data.
   The state object below remembers everything the visitor chose;
   render functions redraw the panels from that state.
   Sending uses mailer.js (demo mode until a Web3Forms key is set).
   ============================================================= */

(function planner() {
  const form = document.getElementById("order-form");
  if (!form) return;
  const $ = (sel) => form.querySelector(sel);
  const $$ = (sel) => [...form.querySelectorAll(sel)];
  const CFG = SHOP.order;
  const LAST_STEP = 4;

  /* ---------- State: what the visitor has chosen so far ---------- */
  const state = {
    step: 1,
    cake: null, // id from SHOP.cakes
    qty: null, // number of servings
    date: null, // { y, m, d }
    time: null, // "HH:MM"
    consent: false,
  };
  let view = null; // month shown in the calendar: { y, m }

  const MONTHS_FMT = new Intl.DateTimeFormat("es-ES", { month: "long", year: "numeric" });
  const DATE_FMT = new Intl.DateTimeFormat("es-ES", { weekday: "long", day: "numeric", month: "long" });
  const cakeById = (id) => SHOP.cakes.find((c) => c.id === id);
  const dateOf = (d) => new Date(d.y, d.m, d.d);
  const sameDay = (a, b) => a && b && a.y === b.y && a.m === b.m && a.d === b.d;

  /* ---------- Step 1: cake tiles ---------- */
  function buildTiles() {
    const wrap = $("[data-tiles]");
    SHOP.cakes.forEach((cake) => {
      const label = document.createElement("label");
      label.className = "tile";
      label.innerHTML = `
        <input type="radio" name="tarta" value="${cake.id}">
        <img src="${cake.img}" width="${cake.w}" height="${cake.h}" alt="${cake.alt}" loading="lazy" decoding="async">
        <span class="tile__name">${cake.name}</span>
        <span class="tile__frame"></span>
        <span class="tile__tick"><svg class="icon" aria-hidden="true"><use href="#i-check"/></svg></span>`;
      label.querySelector("input").addEventListener("change", () => { state.cake = cake.id; update(); });
      wrap.append(label);
    });
  }

  /* ---------- Step 2: servings stepper + presets ---------- */
  function setQty(value) {
    state.qty = Math.min(CFG.maxServings, Math.max(CFG.minServings, value));
    update();
  }
  function buildPresets() {
    const wrap = $("[data-presets]");
    CFG.servingPresets.forEach((n) => {
      const b = document.createElement("button");
      b.type = "button";
      b.className = "pick";
      b.textContent = n;
      b.dataset.preset = n;
      b.setAttribute("aria-label", `${n} raciones`);
      b.addEventListener("click", () => setQty(n));
      wrap.append(b);
    });
  }
  $$("[data-qty]").forEach((btn) => {
    btn.addEventListener("click", () => {
      const delta = Number(btn.dataset.qty);
      if (state.qty === null) { if (delta > 0) setQty(CFG.servingPresets[1]); return; } // first "+" starts at 8
      setQty(state.qty + delta);
    });
  });
  $("[data-msg]").addEventListener("input", update);

  /* ---------- Step 3: calendar (Monday first) ---------- */
  function renderCalendar() {
    const today = shopNow();
    const maxDate = new Date(today.y, today.m, today.d + CFG.daysAhead);
    const grid = $("[data-cal-grid]");
    grid.replaceChildren();
    $("[data-cal-title]").textContent = MONTHS_FMT.format(new Date(view.y, view.m, 1));

    const offset = (new Date(view.y, view.m, 1).getDay() + 6) % 7; // Monday = 0
    for (let i = 0; i < 42; i++) { // always 6 rows so the panel doesn't jump
      const date = new Date(view.y, view.m, 1 - offset + i);
      const cell = { y: date.getFullYear(), m: date.getMonth(), d: date.getDate() };
      const inMonth = cell.m === view.m;
      const isPast = date < dateOf(today);
      const closed = SHOP.hours[date.getDay()].length === 0;
      const tooFar = date > maxDate;

      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = "day";
      btn.textContent = cell.d;
      if (!inMonth) btn.classList.add("is-out");
      if (!inMonth || isPast || closed || tooFar) btn.disabled = true;
      if (sameDay(cell, today)) btn.classList.add("is-today");
      if (sameDay(cell, state.date)) { btn.classList.add("is-selected"); btn.setAttribute("aria-pressed", "true"); }
      btn.setAttribute("aria-label", DATE_FMT.format(date));
      btn.addEventListener("click", () => {
        if (!sameDay(cell, state.date)) state.time = null;
        state.date = cell;
        renderCalendar();
        renderTimes();
        update();
      });
      grid.append(btn);
    }
    // Can't go back before the current month, or past the last allowed month
    form.querySelector('[data-cal="-1"]').disabled = view.y === today.y && view.m === today.m;
    form.querySelector('[data-cal="1"]').disabled = view.y === maxDate.getFullYear() && view.m === maxDate.getMonth();
  }
  $$("[data-cal]").forEach((btn) => {
    btn.addEventListener("click", () => {
      const d = new Date(view.y, view.m + Number(btn.dataset.cal), 1);
      view = { y: d.getFullYear(), m: d.getMonth() };
      renderCalendar();
    });
  });

  // Pick-up time chips, built from the shop's real opening hours for that weekday
  function renderTimes() {
    const box = $("[data-times]");
    box.replaceChildren();
    if (!state.date) {
      const hint = document.createElement("p");
      hint.className = "p-sub";
      hint.textContent = "Elige un día para ver las horas de recogida.";
      box.append(hint);
      return;
    }
    const now = shopNow();
    const isToday = sameDay(state.date, now);
    const ranges = SHOP.hours[dateOf(state.date).getDay()];
    let total = 0;
    ranges.forEach(([open, close], i) => {
      const slots = [];
      for (let t = toMinutes(open); t + CFG.slotMinutes <= toMinutes(close); t += CFG.slotMinutes) {
        if (isToday && t < now.minutes + CFG.sameDayLeadMinutes) continue; // too soon for today
        slots.push(t);
      }
      if (!slots.length) return;
      total += slots.length;
      const group = document.createElement("div");
      group.className = "times__group";
      const title = document.createElement("h4");
      title.textContent = ranges.length > 1 ? (i === 0 ? "Mañana" : "Tarde") : "Mañana";
      const chips = document.createElement("div");
      chips.className = "times__chips";
      chips.setAttribute("role", "group");
      chips.setAttribute("aria-label", `Horas de ${title.textContent.toLowerCase()}`);
      slots.forEach((t) => {
        const label = fromMinutes(t);
        const b = document.createElement("button");
        b.type = "button";
        b.className = "pick" + (state.time === label ? " is-selected" : "");
        b.textContent = label;
        b.setAttribute("aria-pressed", state.time === label ? "true" : "false");
        b.addEventListener("click", () => {
          state.time = label;
          chips.parentElement.parentElement.querySelectorAll(".pick").forEach((p) => {
            const on = p === b;
            p.classList.toggle("is-selected", on);
            p.setAttribute("aria-pressed", on ? "true" : "false");
          });
          update();
        });
        chips.append(b);
      });
      group.append(title, chips);
      box.append(group);
    });
    if (!total) {
      const none = document.createElement("p");
      none.className = "p-sub";
      none.textContent = "Para hoy ya no quedan horas. Elige otro día.";
      box.append(none);
    }
  }

  /* ---------- Step 4: data validation ---------- */
  const nameInput = $("[data-name]");
  const phoneInput = $("[data-phone]");
  const consentInput = $("[data-consent]");
  const validName = () => nameInput.value.trim().length >= 2;
  const validPhone = () => /^[6-9]\d{8}$/.test(phoneInput.value.replace(/[\s.-]/g, "").replace(/^(\+34|0034)/, ""));
  [nameInput, phoneInput].forEach((i) => i.addEventListener("input", () => { clearError(i); update(); }));
  consentInput.addEventListener("change", () => { state.consent = consentInput.checked; $('[data-err="consent"]').hidden = true; update(); });
  function clearError(input) {
    input.closest(".field").classList.remove("has-error");
    input.removeAttribute("aria-invalid");
    const err = input.closest(".field").querySelector(".field__error");
    if (err) err.hidden = true;
  }

  /* ---------- Which steps are done? ---------- */
  function doneFlags() {
    return {
      1: !!state.cake,
      2: state.qty !== null,
      3: !!(state.date && state.time),
      4: validName() && validPhone() && state.consent,
    };
  }

  /* ---------- Redraw everything that depends on the state ---------- */
  function update() {
    const done = doneFlags();
    const msg = $("[data-msg]").value.trim();

    // Tiles stay in sync (when changed from outside)
    $$('.tile input').forEach((i) => (i.checked = i.value === state.cake));

    // Stepper + presets
    $("[data-qty-out]").textContent = state.qty ?? "—";
    $$("[data-preset]").forEach((b) => b.classList.toggle("is-selected", Number(b.dataset.preset) === state.qty));

    // Step pills on top + the "Tu pedido" list on the right
    $$(".step").forEach((btn) => {
      const n = Number(btn.dataset.go);
      btn.classList.toggle("is-current", n === state.step);
      btn.classList.toggle("is-done", done[n]);
      btn.setAttribute("aria-current", n === state.step ? "step" : "false");
      const badge = btn.querySelector("[data-badge]");
      if (done[n] && !badge.querySelector("svg")) {
        badge.replaceChildren(icon("i-check"));
      } else if (!done[n] && badge.querySelector("svg")) {
        badge.textContent = n;
      }
    });
    $$(".todo__row").forEach((row) => row.classList.toggle("is-current", Number(row.dataset.go) === state.step));
    $$("[data-check]").forEach((c) => c.classList.toggle("is-done", done[c.dataset.check]));

    // Summary texts
    const cake = cakeById(state.cake);
    $('[data-sum="1"]').textContent = cake ? cake.name : "Sin elegir";
    $('[data-sum="2"]').textContent = state.qty !== null ? `${state.qty} raciones${msg ? ` · «${msg}»` : ""}` : "Sin elegir";
    $('[data-sum="3"]').textContent = state.date && state.time
      ? `${DATE_FMT.format(dateOf(state.date))}, ${state.time}`
      : state.date ? `${DATE_FMT.format(dateOf(state.date))} · elige hora` : "Sin elegir";
    $('[data-sum="4"]').textContent = done[4] ? `${nameInput.value.trim()} · ${phoneInput.value.trim()}` : "Sin completar";

    // Back / next buttons
    $("[data-prev]").style.visibility = state.step === 1 ? "hidden" : "visible";
    $("[data-next]").hidden = state.step === LAST_STEP;
    $("[data-next]").disabled = !done[state.step];
    // Tell people WHY "Siguiente" is greyed out
    const hints = { 1: "Elige una tarta para continuar.", 2: "Elige cuántas raciones para continuar.", 3: state.date ? "Elige una hora para continuar." : "Elige un día y una hora para continuar." };
    $("[data-hint]").textContent = !done[state.step] && hints[state.step] ? hints[state.step] : "";
  }

  /* ---------- Go to a step (with a smooth slide) ---------- */
  function goTo(n, { focus = false } = {}) {
    n = Math.min(LAST_STEP, Math.max(1, n));
    if (n === state.step) { update(); return; }
    const dir = n > state.step ? "next" : "prev";
    state.step = n;
    $$(".pane").forEach((pane) => {
      const active = Number(pane.dataset.pane) === n;
      pane.hidden = !active;
      pane.classList.remove("enter");
      if (active) {
        pane.dataset.dir = dir;
        void pane.offsetWidth; // restart the CSS animation
        pane.classList.add("enter");
        if (focus) pane.querySelector(".p-title").focus({ preventScroll: true });
      }
    });
    if (n === 3 && !view) { const t = shopNow(); view = { y: t.y, m: t.m }; renderCalendar(); renderTimes(); }
    update();
    // On phones the panel can be off-screen after a step change: bring it back
    const main = $(".p-main");
    if (main.getBoundingClientRect().top < 0) main.scrollIntoView({ block: "start", behavior: "smooth" });
  }
  $$("[data-go]").forEach((b) => b.addEventListener("click", () => goTo(Number(b.dataset.go), { focus: true })));
  $("[data-next]").addEventListener("click", () => goTo(state.step + 1, { focus: true }));
  $("[data-prev]").addEventListener("click", () => goTo(state.step - 1, { focus: true }));

  /* ---------- Send the order ---------- */
  form.addEventListener("submit", async (event) => {
    event.preventDefault();
    const done = doneFlags();
    const msgBox = $("[data-form-msg]");
    msgBox.hidden = true;

    // Pressing Enter on an earlier step just moves on to the next one
    if (state.step < LAST_STEP) { if (done[state.step]) goTo(state.step + 1, { focus: true }); return; }

    // Show friendly errors for whatever is missing
    let firstMissing = null;
    if (!done[1]) firstMissing = firstMissing || 1;
    if (!done[2]) firstMissing = firstMissing || 2;
    if (!done[3]) firstMissing = firstMissing || 3;
    if (firstMissing) {
      msgBox.textContent = "Antes de enviar, completa los pasos que faltan (los verás sin marcar a la derecha).";
      msgBox.hidden = false;
      return;
    }
    let ok = true;
    let firstBad = null;
    if (!validName()) { nameInput.closest(".field").classList.add("has-error"); nameInput.setAttribute("aria-invalid", "true"); $('[data-err="name"]').hidden = false; ok = false; firstBad = firstBad || nameInput; }
    if (!validPhone()) { phoneInput.closest(".field").classList.add("has-error"); phoneInput.setAttribute("aria-invalid", "true"); $('[data-err="phone"]').hidden = false; ok = false; firstBad = firstBad || phoneInput; }
    if (!state.consent) { $('[data-err="consent"]').hidden = false; ok = false; firstBad = firstBad || consentInput; }
    if (!ok) { firstBad.focus(); return; } // jump to the first thing to fix

    // Bots fill the hidden honeypot field: pretend it worked and send nothing
    if ($("[data-hp]").value) { showSent({ demo: false, bot: true }); return; }

    const cake = cakeById(state.cake);
    const msg = $("[data-msg]").value.trim();
    const when = `${DATE_FMT.format(dateOf(state.date))} a las ${state.time}`;
    const message = [
      "Nuevo encargo de tarta desde la web",
      "",
      `Tarta: ${cake.name}`,
      `Raciones: ${state.qty}`,
      `Mensaje en la tarta: ${msg || "(sin mensaje)"}`,
      `Recogida en tienda: ${when}`,
      "",
      `Nombre: ${nameInput.value.trim()}`,
      `Teléfono: ${phoneInput.value.trim()}`,
    ].join("\n");

    const submit = $("[data-submit]");
    submit.disabled = true;
    submit.textContent = "Enviando…";
    try {
      const result = await sendEmail({
        subject: `Nuevo encargo de tarta — ${nameInput.value.trim()}`,
        fromName: "Web La Crem",
        message,
        fields: { nombre: nameInput.value.trim(), telefono: phoneInput.value.trim() },
      });
      showSent({ ...result, message });
    } catch (error) {
      msgBox.textContent = `${error.message} Prueba de nuevo o llámanos.`;
      msgBox.hidden = false;
      submit.disabled = false;
      submit.innerHTML = 'Enviar encargo <svg class="icon" aria-hidden="true"><use href="#i-arrow"/></svg>';
    }
  });

  // Replace the panes with the "sent" message
  function showSent({ demo, message, bot }) {
    $$(".pane").forEach((p) => (p.hidden = true));
    $("[data-pane-nav]").hidden = true;
    const sent = $("[data-sent]");
    sent.hidden = false;
    const demoBox = $("[data-sent-demo]");
    if (demo) {
      $("[data-sent-title]").textContent = "Encargo recibido (modo demo)";
      $("[data-sent-text]").textContent = "Esto es una web de demostración: no se ha enviado nada. Así llegaría el encargo a la pastelería:";
      demoBox.textContent = message;
      demoBox.hidden = false;
    } else {
      $("[data-sent-title]").textContent = "¡Encargo enviado!";
      $("[data-sent-text]").textContent = bot ? "Gracias." : "Gracias. Te llamaremos para confirmar los detalles y el precio.";
      demoBox.hidden = true;
    }
    sent.querySelector(".p-title").focus({ preventScroll: true });
  }

  // "Hacer otro encargo": reset everything
  $("[data-restart]").addEventListener("click", () => {
    Object.assign(state, { step: 1, cake: null, qty: null, date: null, time: null, consent: false });
    form.reset();
    $("[data-sent]").hidden = true;
    $("[data-pane-nav]").hidden = false;
    const submit = $("[data-submit]");
    submit.disabled = false;
    submit.innerHTML = 'Enviar encargo <svg class="icon" aria-hidden="true"><use href="#i-arrow"/></svg>';
    $$(".pane").forEach((p, i) => { p.hidden = i !== 0; });
    if (view) { renderCalendar(); renderTimes(); }
    update();
  });

  /* ---------- "Encargar" links on the product cards pre-select a cake ---------- */
  document.querySelectorAll("a[data-cake]").forEach((link) => {
    link.addEventListener("click", () => {
      if ($("[data-sent]").hidden) { state.cake = link.dataset.cake; goTo(1); update(); }
    });
  });

  /* ---------- Start ---------- */
  buildTiles();
  buildPresets();
  update();
})();
