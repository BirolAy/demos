/* =============================================================
   config.js — ALL of the shop's data lives in this one file.
   Need to change the hours, phone, products or reviews?
   Edit ONLY this file — every page reads from here.
   Anything marked TODO is a placeholder until the shop approves.
   ============================================================= */

const SHOP = {
  // Real name on the shop sign. (Google Maps still lists the shop as "El coral".)
  name: "La Crem",
  tagline: "Fabricación propia. Pasteles, tartas y pan del día en el Actur.",
  address: "C. de Ildefonso Manuel Gil, 33, 50018 Zaragoza",
  mapsUrl:
    "https://www.google.com/maps/search/?api=1&query=La+Crem+pasteleria+C.+de+Ildefonso+Manuel+Gil+33+50018+Zaragoza",
  // Embedded map (only loaded when the visitor presses "Cargar mapa")
  mapsEmbedUrl:
    "https://www.google.com/maps?q=C.+de+Ildefonso+Manuel+Gil+33+50018+Zaragoza&output=embed",

  // TEST NUMBER — not real. Swap in the real one only once the business approves the site.
  phone: "976 00 00 00",
  phoneLink: "tel:+34976000000",

  // Google rating summary (from their Google Maps page)
  rating: { score: 4.7, count: 118 },

  // Opening hours. Keys are JavaScript day numbers:
  // 0 = domingo, 1 = lunes … 6 = sábado. [] means closed.
  hours: {
    0: [["07:30", "14:30"]],
    1: [["07:30", "14:30"], ["16:30", "20:30"]],
    2: [["07:30", "14:30"], ["16:30", "20:30"]],
    3: [["07:30", "14:30"], ["16:30", "20:30"]],
    4: [["07:30", "14:30"], ["16:30", "20:30"]],
    5: [["07:30", "14:30"], ["16:30", "20:30"]],
    6: [["07:30", "14:30"]],
  },
  timeZone: "Europe/Madrid", // the clock and "abierto ahora" always use the shop's time

  // Cake-order planner settings
  order: {
    slotMinutes: 30, // pick-up time chips every 30 minutes
    daysAhead: 90, // how far ahead people can order
    sameDayLeadMinutes: 60, // TODO: ask the shop how much notice a cake needs
    minServings: 4,
    maxServings: 60,
    servingPresets: [6, 8, 10, 12, 16, 20],
  },

  // Cake types shown in step 1 of the planner (photos are the shop's own)
  cakes: [
    { id: "cumple", name: "Cumpleaños", img: "images/tile-cumple.webp", w: 360, h: 450, alt: "Tarta de cumpleaños con nata y un cartel de Happy Birthday" },
    { id: "chocolate", name: "Chocolate y virutas", img: "images/tile-chocolate.webp", w: 360, h: 316, alt: "Tarta de chocolate cubierta de virutas de chocolate" },
    { id: "bombones", name: "Chocolate y bombones", img: "images/tile-bombones.webp", w: 360, h: 480, alt: "Tarta de chocolate con bombones y nata por encima" },
    { id: "lacasitos", name: "Lacasitos", img: "images/tile-lacasitos.webp", w: 360, h: 540, alt: "Tarta de nata con lacasitos de colores y láminas de chocolate" },
    { id: "manzana", name: "Manzana", img: "images/tile-manzana.webp", w: 360, h: 312, alt: "Tarta de manzana con hojaldre y láminas de manzana" },
    { id: "otra", name: "Otra / a tu gusto", img: "images/tile-glaseada.webp", w: 360, h: 416, alt: "Tarta con cobertura de chocolate brillante, macarons y fresas" },
  ],

  // "Lo más pedido" — 4 cards, each with one real line from the Google reviews.
  // TODO: add real prices when the shop gives them (for now: "Precio en tienda").
  products: [
    { label: "Tartas", name: "Tartas para cada ocasión", quote: "Esta tarta la hemos comprado varias veces y nunca defrauda.", who: "Marta L.", img: "images/card-cumple.webp", w: 640, h: 800, alt: "Tarta de cumpleaños con nata y mariposas decorativas", cake: "cumple" },
    { label: "Nata", name: "Nata inigualable", quote: "La nata es inigualable.", who: "Miguel F.", img: "images/card-nata.webp", w: 640, h: 854, alt: "Postre de barquillo con nata y bolitas de chocolate" },
    { label: "Roscones", name: "Roscones", quote: "Excelente, muy bueno el roscón.", who: "Ángeles G.", img: "images/card-roscon.webp", w: 640, h: 480, alt: "Roscón en la vitrina junto a milhojas y pasteles" },
    { label: "Palmeras", name: "Palmeras y ensaimadas", quote: "Las mejores palmeras y ensaimadas de Zaragoza.", who: "Pepe J.", img: "images/card-palmeras.webp", w: 640, h: 480, alt: "Palmeras de hojaldre bañadas en chocolate" },
  ],
  priceNote: "Precio en tienda",

  // Real Google reviews (first name + initial only). From info.md.
  reviews: [
    { name: "Miguel F.", text: "Excelente pastelería. Todo muy buena calidad. La nata es inigualable. Tiene tartas para todas las festividades. Silvia es un encanto, si no puedes entrar porque hay escalón o llevas perros, te saca la compra a la puerta. Las setas de chocolate son un vicio." },
    { name: "Julia A.", text: "Lugar perfecto para encontrar ese algo que haga una ocasión tan especial. Calidad-precio increíble. Nata riquísima. Trato súper amable y tan sonriente que sales con una sonrisa :)" },
    { name: "Javi R.", text: "Además de resolver el problema que tenía con un pedido, la chica que me ha atendido ha sido súper servicial y amable. Sus dulces están buenísimos (especialmente la palmera de chocolate). Sin duda volveré." },
    { name: "Pepe J.", text: "Productos artesanales y de calidad. Siempre buena atención y alegría. Las mejores palmeras y ensaimadas de Zaragoza. Tiene mucha variedad de pastas de té y galletas." },
    { name: "Marta L.", text: "Esta tarta la hemos comprado varias veces y nunca defrauda. El bizcocho está súper esponjoso y sabroso. 100% recomendado." },
    { name: "Rafa L.", text: "De los pocos sitios donde puedes comprar pan que aguanta decente al otro día. Calidad en todos sus productos." },
    { name: "Ángeles G.", text: "Excelente, muy bueno el roscón. Recomiendo todo de esta pastelería." },
    { name: "Miguel G.", text: "Si quieres disfrutar de los mejores dulces de Zaragoza, la mejor atención y encima disfrutar de la simpatía de las chicas… ¡este es el lugar!" },
  ],

  email: {
    // Web3Forms sends to the inbox the access key was created with.
    to: "solarparadoxx01@gmail.com",
    // TODO: go to web3forms.com, enter the email above, and paste the
    // access key they send you here. Empty = demo mode (nothing is sent).
    web3formsKey: "",
  },
};

/* ---------- Small shared helpers ---------- */

const DAY_NAMES = ["Domingo", "Lunes", "Martes", "Miércoles", "Jueves", "Viernes", "Sábado"];

// "07:30" -> 450 (minutes since midnight)
function toMinutes(hhmm) {
  const [h, m] = hhmm.split(":").map(Number);
  return h * 60 + m;
}

// 450 -> "07:30"
function fromMinutes(total) {
  const h = String(Math.floor(total / 60)).padStart(2, "0");
  const m = String(total % 60).padStart(2, "0");
  return `${h}:${m}`;
}

// [["07:30","14:30"],["16:30","20:30"]] -> "07:30–14:30 · 16:30–20:30"
function formatHours(ranges) {
  if (!ranges.length) return "Cerrado";
  return ranges.map(([open, close]) => `${open}–${close}`).join(" · ");
}

// Current date/time in the SHOP's time zone (so the clock is right for everybody).
// Returns { y, m, d, day, minutes, seconds } — m is 0-11, day is 0=domingo.
function shopNow() {
  const parts = new Intl.DateTimeFormat("en-GB", {
    timeZone: SHOP.timeZone,
    year: "numeric", month: "numeric", day: "numeric",
    hour: "numeric", minute: "numeric", second: "numeric",
    hourCycle: "h23",
  }).formatToParts(new Date());
  const get = (type) => Number(parts.find((p) => p.type === type).value);
  const y = get("year"), m = get("month") - 1, d = get("day");
  return {
    y, m, d,
    day: new Date(y, m, d).getDay(),
    minutes: get("hour") * 60 + get("minute"),
    seconds: get("second"),
  };
}

// Is the shop open right now? -> { open, text } e.g. "Abierto ahora · cierra a las 14:30"
function shopStatus() {
  const now = shopNow();
  const today = SHOP.hours[now.day];
  for (const [open, close] of today) {
    if (now.minutes >= toMinutes(open) && now.minutes < toMinutes(close)) {
      return { open: true, text: `Abierto ahora · cierra a las ${close}` };
    }
  }
  // Closed: look for the next opening (later today, tomorrow, or a later day)
  const later = today.find(([open]) => toMinutes(open) > now.minutes);
  if (later) return { open: false, text: `Cerrado · abre a las ${later[0]}` };
  for (let i = 1; i <= 7; i++) {
    const next = SHOP.hours[(now.day + i) % 7];
    if (next.length) {
      const when = i === 1 ? "mañana" : DAY_NAMES[(now.day + i) % 7].toLowerCase();
      return { open: false, text: `Cerrado · abre ${when} a las ${next[0][0]}` };
    }
  }
  return { open: false, text: "Cerrado" };
}
