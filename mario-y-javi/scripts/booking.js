/* =============================================================
   booking.js — step-by-step booking, like creating a Gmail account.
   1 Barbero → 2 Servicio → 3 Día y hora → 4 Tus datos → 5 Revisar → ¡Listo!
   One question per screen, Back / Next, progress bar, clickable chips.
   ============================================================= */

(function () {
  const form = document.getElementById("booking-form");
  if (!form) return;

  const TOTAL = 5;
  const STEPS = {
    1: { title: "Elige tu barbero", sub: "¿Con quién quieres tu cita?" },
    2: { title: "¿Qué te hacemos?", sub: "Elige el servicio. Verás el precio antes de confirmar." },
    3: { title: "Elige día y hora", sub: "Primero el día; después se abren las horas libres." },
    4: { title: "Tus datos", sub: "Para confirmar la cita y avisarte si hay algún cambio." },
    5: { title: "Revisa tu cita", sub: "Comprueba que todo está bien y confírmala." },
  };

  /* ---------- State: what the person has chosen so far ---------- */
  const state = { step: 1, barber: null, service: null, date: null, time: null };

  /* ---------- Elements ---------- */
  const $ = (selector) => form.querySelector(selector);
  const panels = [...form.querySelectorAll(".wizard__step")];
  const countEl = $("[data-wizard-count]");
  const titleEl = $("[data-wizard-title]");
  const subEl = $("[data-wizard-sub]");
  const chipsEl = $("[data-wizard-chips]");
  const errorEl = $("[data-wizard-error]");
  const footEl = $("[data-wizard-foot]");
  const backBtn = $("[data-wizard-back]");
  const nextBtn = $("[data-wizard-next]");
  const nextLabel = $("[data-next-label]");
  const progressBars = [...form.querySelectorAll(".wizard__progress i")];
  const barbersEl = $("[data-barbers]");
  const servicesEl = $("[data-services]");
  const monthEl = $("[data-cal-month]");
  const gridEl = $("[data-cal-grid]");
  const prevMonthBtn = $("[data-cal-prev]");
  const nextMonthBtn = $("[data-cal-next]");
  const timesEl = $("[data-times]");
  const timesDateEl = $("[data-times-date]");
  const timesGroupsEl = $("[data-times-groups]");
  const doneEl = $("[data-booking-done]");
  const consentSwitch = $("[data-consent-switch]");
  const moreBtn = $("[data-wizard-more]");
  const menuEl = $("[data-wizard-menu]");

  /* ---------- Date helpers ---------- */
  const fmtMonth = new Intl.DateTimeFormat("es-ES", { month: "long", year: "numeric" });
  const fmtLong = new Intl.DateTimeFormat("es-ES", { weekday: "long", day: "numeric", month: "long", year: "numeric" });
  const fmtShort = new Intl.DateTimeFormat("es-ES", { weekday: "short", day: "numeric", month: "short" });

  // "lunes, 30 de noviembre" -> "Lunes, 30 de noviembre" (only the first letter)
  const cap = (text) => text.charAt(0).toUpperCase() + text.slice(1);
  const startOfDay = (d) => new Date(d.getFullYear(), d.getMonth(), d.getDate());
  const addDays = (d, days) => new Date(d.getFullYear(), d.getMonth(), d.getDate() + days);
  const sameDay = (a, b) => Boolean(a && b) && a.toDateString() === b.toDateString();
  const toMinutes = (hhmm) => {
    const [h, m] = hhmm.split(":").map(Number);
    return h * 60 + m;
  };
  const toHHMM = (mins) => `${String(Math.floor(mins / 60)).padStart(2, "0")}:${String(mins % 60).padStart(2, "0")}`;

  const today = startOfDay(new Date());
  const lastDay = addDays(today, SHOP.bookingDaysAhead);
  let viewMonth = new Date(today.getFullYear(), today.getMonth(), 1);

  // Opening hours → 30-min slots. Slots less than 30 min from now count as "past".
  function slotsFor(date) {
    const ranges = SHOP.hours[date.getDay()] || [];
    const now = new Date();
    const nowMins = sameDay(date, now) ? now.getHours() * 60 + now.getMinutes() + 30 : -1;
    const slots = [];
    ranges.forEach(([open, close]) => {
      for (let t = toMinutes(open); t + SHOP.slotMinutes <= toMinutes(close); t += SHOP.slotMinutes) {
        slots.push({ time: toHHMM(t), mins: t, past: t < nowMins });
      }
    });
    return slots;
  }
  const isBookable = (date) => date >= today && date <= lastDay && slotsFor(date).some((s) => !s.past);

  /* ---------- Small UI helpers ---------- */
  const icon = (id) => `<svg class="icon" aria-hidden="true"><use href="images/icons.svg#${id}"/></svg>`;

  function showError(text) {
    errorEl.textContent = text;
  }
  function clearError() {
    errorEl.textContent = "";
    consentSwitch.classList.remove("is-invalid");
  }

  // After a mouse/finger pick, move on by itself (keyboard users press Next)
  function autoAdvance(fromStep) {
    setTimeout(() => {
      if (state.step === fromStep) next();
    }, 420);
  }

  /* ---------- Step 1: barbers ---------- */
  SHOP.barbers.forEach((barber) => {
    const label = document.createElement("label");
    label.className = "tile";
    label.innerHTML = `
      <input type="radio" name="barber" value="">
      <span class="tile__check">${icon("i-check")}</span>
      <span class="tile__avatar" aria-hidden="true"></span>
      <span class="tile__name"></span>
      <span class="tile__role">Barbero</span>`;
    const input = label.querySelector("input");
    input.value = barber.name;
    label.querySelector(".tile__avatar").textContent = barber.name.charAt(0);
    label.querySelector(".tile__name").textContent = barber.name;

    input.addEventListener("change", () => {
      state.barber = barber.name;
      clearError();
      updateChips();
    });
    label.addEventListener("pointerup", () => autoAdvance(1));
    barbersEl.append(label);
  });

  /* ---------- Step 2: services ---------- */
  SHOP.services.forEach((service, index) => {
    const label = document.createElement("label");
    label.className = "option";
    label.innerHTML = `<input type="radio" name="service"><span class="option__name"></span><span class="option__price"></span>`;
    const input = label.querySelector("input");
    input.value = String(index);
    label.querySelector(".option__name").textContent = service.name;
    label.querySelector(".option__price").textContent = formatPrice(service.price);

    input.addEventListener("change", () => {
      state.service = service;
      clearError();
      updateChips();
    });
    label.addEventListener("pointerup", () => autoAdvance(2));
    servicesEl.append(label);
  });

  /* ---------- Step 3: calendar ---------- */
  function renderCalendar() {
    monthEl.textContent = cap(fmtMonth.format(viewMonth));

    const cells = ["L", "M", "X", "J", "V", "S", "D"].map((letter) => {
      const el = document.createElement("span");
      el.className = "cal__dow";
      el.setAttribute("aria-hidden", "true");
      el.textContent = letter;
      return el;
    });

    const offset = (viewMonth.getDay() + 6) % 7; // weeks start on Monday
    for (let i = 0; i < offset; i++) cells.push(document.createElement("span"));

    const daysInMonth = new Date(viewMonth.getFullYear(), viewMonth.getMonth() + 1, 0).getDate();
    for (let day = 1; day <= daysInMonth; day++) {
      const date = new Date(viewMonth.getFullYear(), viewMonth.getMonth(), day);
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = "cal__day";
      btn.textContent = day;
      btn.setAttribute("aria-label", fmtLong.format(date));
      btn.setAttribute("aria-pressed", String(sameDay(date, state.date)));
      if (sameDay(date, today)) btn.classList.add("is-today");
      if (!isBookable(date)) btn.disabled = true;
      btn.addEventListener("click", () => selectDate(date, btn));
      cells.push(btn);
    }
    gridEl.replaceChildren(...cells);

    prevMonthBtn.disabled = viewMonth <= new Date(today.getFullYear(), today.getMonth(), 1);
    nextMonthBtn.disabled = new Date(viewMonth.getFullYear(), viewMonth.getMonth() + 1, 1) > lastDay;
  }

  prevMonthBtn.addEventListener("click", () => {
    viewMonth = new Date(viewMonth.getFullYear(), viewMonth.getMonth() - 1, 1);
    renderCalendar();
  });
  nextMonthBtn.addEventListener("click", () => {
    viewMonth = new Date(viewMonth.getFullYear(), viewMonth.getMonth() + 1, 1);
    renderCalendar();
  });

  function selectDate(date, button) {
    state.date = date;
    state.time = null;
    gridEl.querySelectorAll(".cal__day").forEach((b) => b.setAttribute("aria-pressed", String(b === button)));
    nextBtn.classList.remove("is-ready");
    clearError();
    renderTimes();
    updateChips();
  }

  // The time panel that expands under the calendar
  function renderTimes() {
    const slots = slotsFor(state.date);
    timesDateEl.textContent = cap(fmtLong.format(state.date));

    const groups = [
      { label: "Mañana", icon: "i-sun", items: slots.filter((s) => s.mins < 14 * 60) },
      { label: "Tarde", icon: "i-sunset", items: slots.filter((s) => s.mins >= 14 * 60) },
    ].filter((group) => group.items.length);

    timesGroupsEl.replaceChildren(
      ...groups.map((group) => {
        const wrap = document.createElement("div");
        wrap.className = "times__group";
        wrap.innerHTML = `<p class="times__label">${icon(group.icon)}${group.label}</p>`;
        const grid = document.createElement("div");
        grid.className = "slots";
        group.items.forEach((slot) => {
          const btn = document.createElement("button");
          btn.type = "button";
          btn.className = "slot";
          btn.textContent = slot.time;
          btn.disabled = slot.past;
          btn.setAttribute("aria-pressed", String(slot.time === state.time));
          btn.addEventListener("click", () => {
            state.time = slot.time;
            timesGroupsEl.querySelectorAll(".slot").forEach((b) => b.setAttribute("aria-pressed", String(b === btn)));
            clearError();
            updateChips();
            nextBtn.classList.add("is-ready"); // "Siguiente" gently pulses
          });
          grid.append(btn);
        });
        wrap.append(grid);
        return wrap;
      })
    );

    timesEl.inert = false;
    timesEl.classList.add("is-open");

    // On phones the times open below the calendar — glide them into view
    if (window.matchMedia("(max-width: 999px)").matches) {
      setTimeout(() => timesEl.scrollIntoView({ behavior: "smooth", block: "nearest" }), 350);
    }
  }

  /* ---------- Chips: a summary you can click to go back ---------- */
  function updateChips() {
    const chips = [];
    if (state.barber) chips.push({ step: 1, text: state.barber, icon: "i-users" });
    if (state.service) chips.push({ step: 2, text: state.service.name, icon: "i-scissors" });
    if (state.date) {
      chips.push({ step: 3, text: fmtShort.format(state.date) + (state.time ? ` · ${state.time}` : ""), icon: "i-calendar" });
    }
    chipsEl.replaceChildren(
      ...chips.map((chip) => {
        const li = document.createElement("li");
        const btn = document.createElement("button");
        btn.type = "button";
        btn.innerHTML = `<b>${icon(chip.icon)}</b><span></span>`;
        btn.querySelector("span").textContent = chip.text;
        btn.setAttribute("aria-label", `Cambiar: ${chip.text}`);
        btn.addEventListener("click", () => {
          if (state.step <= TOTAL) go(chip.step);
        });
        li.append(btn);
        return li;
      })
    );
  }

  /* ---------- Step 5: fill the "ticket" ---------- */
  function fillTicket() {
    const set = (key, value) => ($(`[data-t="${key}"]`).textContent = value);
    set("time", state.time);
    set("date", cap(fmtLong.format(state.date)));
    set("barber", state.barber);
    set("service", state.service.name);
    set("price", formatPrice(state.service.price));
    set("name", form.elements.name.value.trim());
    set("phone", form.elements.phone.value.trim());
  }

  /* ---------- Moving between steps ---------- */
  function go(step, { focus = true } = {}) {
    const goingBack = step < state.step;
    state.step = step;

    panels.forEach((panel) => {
      const isThis = Number(panel.dataset.step) === step;
      panel.hidden = !isThis;
      panel.classList.remove("is-entering", "is-entering-back");
      if (isThis) {
        void panel.offsetWidth; // restart the slide-in animation
        panel.classList.add(goingBack ? "is-entering-back" : "is-entering");
      }
    });

    clearError();
    nextBtn.classList.toggle("is-ready", step === 3 && Boolean(state.time));
    nextBtn.disabled = false;

    if (step <= TOTAL) {
      countEl.textContent = `Paso ${step} de ${TOTAL}`;
      titleEl.textContent = STEPS[step].title;
      subEl.textContent = STEPS[step].sub;
      nextLabel.textContent = step === TOTAL ? "Confirmar cita" : "Siguiente";
    }
    backBtn.hidden = step === 1;
    footEl.hidden = step > TOTAL;

    progressBars.forEach((bar, i) => {
      bar.classList.toggle("is-done", i < step - 1);
      bar.classList.toggle("is-current", i === step - 1);
    });

    if (step === 3) {
      if (state.date) {
        timesEl.inert = false;
        timesEl.classList.add("is-open");
      }
    }
    if (step === 5) fillTicket();

    updateChips();
    if (focus) {
      titleEl.focus({ preventScroll: true });
      // on phones, bring the top of the card back into view
      if (form.getBoundingClientRect().top < 0) form.scrollIntoView({ behavior: "smooth", block: "start" });
    }
  }

  /* ---------- Checking each step ---------- */
  function markField(name, message) {
    const box = form.querySelector(`[data-tf="${name}"]`);
    box.classList.add("is-invalid");
    box.querySelector("[data-help]").textContent = message;
    form.elements[name].focus();
  }
  function resetField(name, helpText) {
    const box = form.querySelector(`[data-tf="${name}"]`);
    box.classList.remove("is-invalid");
    box.querySelector("[data-help]").textContent = helpText;
  }
  form.elements.name.addEventListener("input", () => resetField("name", "Así sabremos quién eres al llegar."));
  form.elements.phone.addEventListener("input", () => resetField("phone", "Solo para avisarte si hay algún cambio."));
  form.elements.consent.addEventListener("change", clearError);

  // Returns true when the current step is complete; otherwise shows why and returns false
  function stepIsValid(step) {
    const fail = (message) => {
      showError(message);
      return false;
    };

    if (step === 1 && !state.barber) return fail("Elige un barbero para continuar.");
    if (step === 2 && !state.service) return fail("Elige un servicio para continuar.");
    if (step === 3 && !state.date) return fail("Elige un día en el calendario.");
    if (step === 3 && !state.time) return fail("Ahora elige una hora.");

    if (step === 4) {
      const name = form.elements.name.value.trim();
      const digits = form.elements.phone.value.replace(/\D/g, "");
      if (name.length < 2) {
        markField("name", "Escribe tu nombre.");
        return false;
      }
      if (digits.length < 9 || digits.length > 12) {
        markField("phone", "Escribe un teléfono válido (9 cifras).");
        return false;
      }
    }

    if (step === 5 && !form.elements.consent.checked) {
      consentSwitch.classList.add("is-invalid");
      return fail("Activa el interruptor para aceptar la política de privacidad.");
    }
    return true;
  }

  function next() {
    if (!stepIsValid(state.step)) return;
    if (state.step < TOTAL) go(state.step + 1);
    else submit();
  }

  // "Siguiente" is the form's submit button, so Enter in a field also goes forward
  form.addEventListener("submit", (event) => {
    event.preventDefault();
    next();
  });
  backBtn.addEventListener("click", () => go(Math.max(1, state.step - 1)));

  /* ---------- Sending ---------- */
  async function submit() {
    if (form.elements.botcheck.checked) return; // bots tick the invisible box

    const name = form.elements.name.value.trim();
    const phone = form.elements.phone.value.trim();
    const note = form.elements.note.value.trim();
    const dateText = fmtLong.format(state.date);
    const subject = `Nueva cita – ${state.barber} · ${fmtShort.format(state.date)} · ${state.time}`;
    const message = [
      `Hola ${state.barber}, tengo una cita contigo el ${dateText} a las ${state.time}.`,
      "",
      `Servicio: ${state.service.name} (${formatPrice(state.service.price)})`,
      `Nombre: ${name}`,
      `Teléfono: ${phone}`,
      note ? `Comentario: ${note}` : null,
      "",
      "— Enviado desde la web de Mario & Javi",
    ]
      .filter((line) => line !== null)
      .join("\n");

    nextBtn.disabled = true;
    nextLabel.textContent = "Enviando…";
    form.setAttribute("aria-busy", "true");
    try {
      const result = await sendEmail({ subject, message, fromName: name, fields: { name, phone } });
      showDone({ subject, message, dateText, demo: result.demo });
    } catch (error) {
      showError(`${error.message} Inténtalo de nuevo o llámanos.`);
      nextLabel.textContent = "Confirmar cita";
    } finally {
      nextBtn.disabled = false;
      form.removeAttribute("aria-busy");
    }
  }

  function showDone({ subject, message, dateText, demo }) {
    const check = `<svg class="done__check" viewBox="0 0 52 52" aria-hidden="true"><circle cx="26" cy="26" r="25"/><path d="M15 27l7 7 15-15"/></svg>`;
    doneEl.innerHTML = check;

    const text = document.createElement("p");
    text.textContent = demo
      ? `Aún no hay clave de Web3Forms en config.js, así que no se ha enviado nada. Este es el email que recibiría ${SHOP.email.to}:`
      : `Hemos enviado tu cita del ${dateText} a las ${state.time} con ${state.barber}. Si hay algún cambio te llamaremos.`;
    doneEl.append(text);

    if (demo) {
      const preview = document.createElement("pre");
      preview.className = "done__preview";
      preview.textContent = `Asunto: ${subject}\n\n${message}`;
      doneEl.append(preview);
    }

    const again = document.createElement("button");
    again.type = "button";
    again.className = "btn btn--yellow";
    again.textContent = "Pedir otra cita";
    again.addEventListener("click", reset);
    doneEl.append(again);

    go(TOTAL + 1);
    countEl.textContent = demo ? "Modo demo" : "Listo";
    titleEl.textContent = demo ? "Así quedaría tu cita" : "¡Cita solicitada!";
    subEl.textContent = demo ? "Todavía no se ha enviado nada." : "Te esperamos en C. de Averroes, 14.";
    progressBars.forEach((bar) => bar.classList.add("is-done"));
  }

  function reset() {
    form.reset();
    Object.assign(state, { barber: null, service: null, date: null, time: null });
    timesEl.classList.remove("is-open");
    timesEl.inert = true;
    viewMonth = new Date(today.getFullYear(), today.getMonth(), 1);
    renderCalendar();
    resetField("name", "Así sabremos quién eres al llegar.");
    resetField("phone", "Solo para avisarte si hay algún cambio.");
    go(1);
  }

  /* ---------- ••• menu ---------- */
  function closeMenu() {
    menuEl.hidden = true;
    moreBtn.setAttribute("aria-expanded", "false");
  }
  moreBtn.addEventListener("click", (event) => {
    event.stopPropagation();
    const open = menuEl.hidden;
    menuEl.hidden = !open;
    moreBtn.setAttribute("aria-expanded", String(open));
  });
  document.addEventListener("click", (event) => {
    if (!menuEl.hidden && !menuEl.contains(event.target)) closeMenu();
  });
  document.addEventListener("keydown", (event) => {
    if (event.key === "Escape" && !menuEl.hidden) {
      closeMenu();
      moreBtn.focus();
    }
  });
  $("[data-wizard-restart]").addEventListener("click", () => {
    closeMenu();
    reset();
  });

  /* ---------- Start ---------- */
  renderCalendar();

  // "Reservar con Mario" on the About page → index.html?barbero=Mario#reservar
  const preselected = new URLSearchParams(location.search).get("barbero");
  const preInput = [...barbersEl.querySelectorAll("input")].find((input) => input.value === preselected);
  if (preInput) {
    preInput.checked = true;
    state.barber = preInput.value;
    go(2, { focus: false });
  } else {
    go(1, { focus: false });
  }
})();
