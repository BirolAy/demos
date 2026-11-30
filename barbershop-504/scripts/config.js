/* =============================================================
   config.js — ALL of the shop's data lives in this one file.
   Need to change the hours, phone, prices or reviews?
   Edit ONLY this file — the page (main.js) reads from here.
   Anything marked TODO is a placeholder until the shop approves.
   ============================================================= */

const SHOP = {
  name: "Barbershop 504",
  tagline: "Más que una barbería, tu espacio de confianza.",
  address: "C. de Clara Campoamor, 1, 50018 Zaragoza",
  addressNote: "Cerca de la puerta principal de Grancasa, junto al World Trade Center.",
  mapsUrl:
    "https://www.google.com/maps/search/?api=1&query=Barbershop+504+C.+de+Clara+Campoamor+1+50018+Zaragoza",

  // They already take bookings on Booksy: every "Reservar" button opens this page.
  bookingUrl: "https://booksy.com/es-es/141109_barbershop-504_barberia_33237_zaragoza",

  // TEST NUMBER — not real. Swap in the real one only once the business approves the site.
  phone: "600 00 00 00",
  phoneLink: "tel:+34600000000",

  // Ratings (Google Maps + Booksy, collected 2026-11-29)
  rating: {
    google: { score: "4,9", count: 87 },
    booksy: { score: "5,0", count: 694 },
  },

  // Opening hours. Keys are JavaScript day numbers: 0 = domingo … 6 = sábado. [] = closed.
  hours: {
    0: [],
    1: [["09:30", "21:00"]],
    2: [["09:30", "21:00"]],
    3: [["09:30", "21:00"]],
    4: [["09:30", "21:00"]],
    5: [["09:30", "21:00"]],
    6: [["09:30", "15:30"]],
  },

  // Price list copied from their Booksy page. "from: true" shows "desde".
  serviceGroups: [
    {
      title: "Corte",
      items: [
        { name: "Corte caballero", price: 15, time: "30 min" },
        { name: "Niños (hasta 6 años)", price: 14, time: "30 min" },
        { name: "Corte y barba", price: 22, time: "1 h" },
        { name: "Jubilados", price: 10, time: "30 min" },
      ],
    },
    {
      title: "Barba",
      items: [
        { name: "Afeitado barba", price: 7, time: "30 min" },
        { name: "Arreglo barba completa", price: 8, time: "30 min" },
      ],
    },
    {
      title: "Diseño",
      items: [{ name: "Diseño", price: 4, from: true, time: "5 min" }],
    },
    {
      title: "Cejas",
      items: [{ name: "Marcas cejas (con cuchilla)", price: 4, time: "5 min" }],
    },
    {
      title: "Tarifa especial Cuerpos y Fuerzas del Estado",
      items: [
        { name: "Corte", price: 12, time: "30 min" },
        { name: "Corte y barba", price: 19, time: "45 min" },
      ],
    },
  ],

  // Team from their Booksy page. TODO: confirm roles/photos with the shop.
  team: [
    { name: "Misael", role: "Barbero" },
    { name: "Carlos Gutiérrez", role: "Propietario" },
    { name: "Agron", role: "Barbero" },
    { name: "Ronaldo Lagos", role: "Barbero" },
    { name: "Juank Moreno", role: "Barbero" },
  ],

  // Real reviews (first name + initial only).
  reviews: [
    { name: "Manuel H.", source: "Google", text: "Soy cliente desde el principio. En general todos muy simpáticos y buenos profesionales. A mí me arregla Carlos que es de 10, tenía que cortarme el pelo antes de un viaje y hoy me ha hecho un hueco sin tener cita previa. Así que es totalmente recomendable." },
    { name: "María", source: "Google", text: "Carlos es un auténtico profesional. Mi marido lleva tiempo viniendo y siempre sale encantado tanto con el corte como con el trato. Se nota la experiencia, el cuidado por los detalles y el buen ambiente de la peluquería." },
    { name: "Luxman T.", source: "Google", text: "Unos artistas con la cuchilla. Todo muy limpio y ordenado, el trato amigable sumado a que te aconsejan qué corte te va a quedar mejor hace que sean unos grandes profesionales, tanto Carlos como Ronaldo." },
    { name: "Nicolás M.", source: "Google", text: "Excelente peluquería. El ambiente es agradable, el personal muy profesional y el resultado siempre perfecto. Escuchan lo que quieres y te asesoran con mucha paciencia." },
    { name: "Pedro G.", source: "Google", text: "Todos y cada uno de los peluqueros de este local son súper profesionales. El trato al cliente es exquisito. Precios justos. Totalmente recomendables." },
    { name: "Carlos", source: "Booksy", text: "Da gusto esta peluquería. Buena música, buen ambiente, mucha amabilidad. Te sientes como en casa." },
    { name: "Juanma", source: "Google", text: "Misael es un gran profesional. En general todos los chicos son muy simpáticos y atentos." },
    { name: "Roberto O.", source: "Google", text: "La mejor barbería de Zaragoza, la mejor atención y sin duda el mejor equipo." },
  ],

  // Initials for the round avatar stack in the hero (letters, not faces).
  avatarInitials: ["M", "C", "A", "R", "J"],

  email: {
    // Web3Forms sends to the inbox the access key was created with.
    to: "solarparadoxx01@gmail.com",
    // TODO: go to web3forms.com, enter the email above, and paste the access key here.
    // Empty = demo mode (nothing is sent, the form shows what WOULD be sent).
    web3formsKey: "",
  },
};
