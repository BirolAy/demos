/* =============================================================
   config.js — ALL of the shop's data lives in this one file.
   Need to change the hours, phone, prices or reviews?
   Edit ONLY this file — every page reads from here.
   Anything marked TODO is a placeholder until we get the real info.
   ============================================================= */

const SHOP = {
  name: "Mario & Javi",
  address: "C. de Averroes, 14, 50018 Zaragoza",
  mapsUrl:
    "https://www.google.com/maps/search/?api=1&query=Mario+y+Javi+peluqueria+C.+de+Averroes+14+50018+Zaragoza",

  // TEST NUMBER — not real. Swap in the shop's number only once they approve the site.
  phone: "976 00 00 00",
  phoneLink: "tel:+34976000000",

  // TODO: the shop's real Facebook page URL
  facebook: "https://www.facebook.com/",

  // Google rating summary (from their Google Maps page)
  rating: {
    score: 4.8,
    count: 432,
    bars: { 5: 92, 4: 7, 3: 1, 2: 1, 1: 1 }, // % width of each bar
  },

  // Opening hours. Keys are JavaScript day numbers:
  // 0 = domingo, 1 = lunes … 6 = sábado. [] means closed.
  // Real hours from their Google Maps listing (checked 29 Nov 2026).
  hours: {
    0: [],
    1: [["09:20", "13:00"], ["15:45", "20:00"]],
    2: [["09:20", "13:00"], ["15:45", "20:00"]],
    3: [["09:20", "13:00"], ["15:45", "20:00"]],
    4: [["09:00", "14:00"], ["15:00", "20:00"]],
    5: [["09:00", "14:00"], ["15:00", "20:00"]],
    6: [],
  },
  slotMinutes: 30, // length of one appointment slot
  bookingDaysAhead: 60, // how far ahead people can book

  barbers: [
    { id: "mario", name: "Mario" },
    { id: "javi", name: "Javi" },
  ],

  // From the "Tarifa de precios" board next to their door.
  // TODO: confirm with the shop — the photo may be old.
  services: [
    { name: "Corte de pelo", price: 11.8 },
    { name: "Corte niño (6–10 años)", price: 11.0 },
    { name: "Corte bebé (0–5 años)", price: 10.0 },
    { name: "Corte parados", price: 9.5 },
    { name: "Corte jubilados", price: 8.2 },
    { name: "Arreglo de barba", price: 8.0 },
    { name: "Afeitado", price: 11.0 },
    { name: "Cejas", price: 5.9 },
    { name: "Mechas", price: 16.0 },
    { name: "Baño de color / tinte", price: 13.5 },
  ],

  // Real Google reviews in their original Spanish (first name + initial only, for privacy).
  reviews: [
    {
      name: "Carlos M.",
      text: "Chavales jóvenes con ganas de trabajar y lo hacen de lujo!",
    },
    {
      name: "Javier M.",
      text: "Un sitio donde trabajan mucho, siempre están ocupados, con una atención y resultado excelente, en mi caso por parte de Cristian. Muy recomendable.",
    },
    {
      name: "José Luis",
      text: "De los mejores peluqueros que puedes encontrar en Zaragoza. Buen ambiente de trabajo, profesionalidad y simpatía. Imprescindible pedir cita previa.",
    },
    {
      name: "Ignacio T.",
      text: "Servicio bastante rápido siempre que he ido y corte de pelo bastante bien, de precio también está muy bien. El ambiente es bastante joven pero serio. Recomendado para cortarse el pelo todas las edades.",
    },
  ],

  email: {
    // Web3Forms sends to the inbox the access key was created with.
    to: "solarparadoxx01@gmail.com",
    // TODO: go to web3forms.com, enter the email above, and paste
    // the access key they send you here. Empty = demo mode.
    web3formsKey: "",
  },
};

/* ---------- Small shared helpers ---------- */

const DAY_NAMES = ["Domingo", "Lunes", "Martes", "Miércoles", "Jueves", "Viernes", "Sábado"];

// 11.8 -> "11,80 €"
function formatPrice(value) {
  return new Intl.NumberFormat("es-ES", { style: "currency", currency: "EUR" }).format(value);
}

// [["09:30","13:30"],["16:30","20:30"]] -> "09:30–13:30 · 16:30–20:30"
function formatHours(ranges) {
  if (!ranges.length) return "Cerrado";
  return ranges.map(([open, close]) => `${open}–${close}`).join(" · ");
}
