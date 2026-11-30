/* =============================================================
   pages.js — extras for Sobre nosotros + Contacto
   1. Price list (drawn from config.js)
   2. Click-to-load Google Map (no Google cookies until clicked)
   3. Contact form → Web3Forms (same sendEmail() as the booking)
   ============================================================= */

(function () {
  /* ---------- 1. Price list ---------- */
  document.querySelectorAll("[data-prices]").forEach((list) => {
    list.replaceChildren(
      ...SHOP.services.map((service) => {
        const li = document.createElement("li");
        const name = document.createElement("span");
        name.textContent = service.name;
        const price = document.createElement("span");
        price.className = "prices__price";
        price.textContent = formatPrice(service.price);
        li.append(name, price);
        return li;
      })
    );
  });

  /* ---------- 2. Map: only loads when the visitor clicks (privacy) ---------- */
  const mapBtn = document.querySelector("[data-map-load]");
  mapBtn?.addEventListener("click", () => {
    const iframe = document.createElement("iframe");
    iframe.src = `https://www.google.com/maps?q=${encodeURIComponent(SHOP.address)}&output=embed`;
    iframe.title = `Mapa: ${SHOP.address}`;
    iframe.referrerPolicy = "no-referrer-when-downgrade";
    iframe.allowFullscreen = true;
    mapBtn.closest(".map").replaceChildren(iframe);
  });

  /* ---------- 3. Contact form ---------- */
  const form = document.getElementById("contact-form");
  if (!form) return;

  const statusEl = form.querySelector("[data-contact-status]");
  const submitBtn = form.querySelector("button[type=submit]");

  function showStatus(text, type) {
    statusEl.textContent = text;
    statusEl.className = "form-status" + (type ? ` form-status--${type}` : "");
  }
  function markInvalid(input, message) {
    input.setAttribute("aria-invalid", "true");
    input.focus();
    showStatus(message, "error");
  }
  form.querySelectorAll(".input").forEach((input) =>
    input.addEventListener("input", () => input.removeAttribute("aria-invalid"))
  );

  form.addEventListener("submit", async (event) => {
    event.preventDefault();
    const { name, contact, message, consent, botcheck } = form.elements;

    const nameValue = name.value.trim();
    const contactValue = contact.value.trim();
    const messageValue = message.value.trim();
    const looksLikeEmail = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(contactValue);
    const looksLikePhone = contactValue.replace(/\D/g, "").length >= 9;

    if (nameValue.length < 2) return markInvalid(name, "Escribe tu nombre.");
    if (!looksLikeEmail && !looksLikePhone) {
      return markInvalid(contact, "Escribe un email o un teléfono válido para poder responderte.");
    }
    if (messageValue.length < 10) return markInvalid(message, "Cuéntanos un poco más (mínimo 10 letras).");
    if (!consent.checked) {
      consent.focus();
      return showStatus("Tienes que aceptar la política de privacidad.", "error");
    }
    if (botcheck.checked) return;

    submitBtn.disabled = true;
    showStatus("Enviando…");
    try {
      const result = await sendEmail({
        subject: `Mensaje desde la web – ${nameValue}`,
        message: `${messageValue}\n\nNombre: ${nameValue}\nContacto: ${contactValue}\n\n— Enviado desde la web de Mario & Javi`,
        fromName: nameValue,
        fields: { name: nameValue, contacto: contactValue },
      });
      form.reset();
      showStatus(
        result.demo
          ? "Modo demo: no se ha enviado nada porque falta la clave de Web3Forms en config.js."
          : "¡Mensaje enviado! Te responderemos lo antes posible.",
        "ok"
      );
    } catch (error) {
      showStatus(`${error.message} Inténtalo de nuevo o llámanos.`, "error");
    } finally {
      submitBtn.disabled = false;
    }
  });
})();
