/* =============================================================
   mailer.js — sends an email through Web3Forms.
   A static website has no server, so it can't send email itself.
   Web3Forms receives our data and emails it to the inbox the
   access key was created for (solarparadoxx01@gmail.com).
   Used by the cake-order planner.
   ============================================================= */

const WEB3FORMS_URL = "https://api.web3forms.com/submit";

// Returns { demo: true } when there's no key yet (nothing is sent).
async function sendEmail({ subject, message, fromName, fields = {} }) {
  const key = (SHOP.email.web3formsKey || "").trim();
  if (!key) return { demo: true };

  let response;
  try {
    response = await fetch(WEB3FORMS_URL, {
      method: "POST",
      headers: { "Content-Type": "application/json", Accept: "application/json" },
      body: JSON.stringify({
        access_key: key,
        subject,
        from_name: fromName || "Web La Crem",
        message,
        ...fields,
      }),
    });
  } catch {
    throw new Error("No hay conexión a internet.");
  }

  const data = await response.json().catch(() => ({}));
  if (!response.ok || !data.success) {
    throw new Error(data.message || "No se pudo enviar el encargo.");
  }
  return { demo: false };
}
