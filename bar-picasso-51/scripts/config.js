/* =============================================================
   config.js — ALL of the bar's data lives in this one file.
   Need to change the hours, phone, menu or reviews?
   Edit ONLY this file — the page reads everything from here.
   Anything marked TODO is a placeholder until the bar approves.
   ============================================================= */

const BAR = {
  name: "Bar Picasso 51",
  address: "C. de Pablo Ruiz Picasso, 51, 50018 Zaragoza",
  area: "Actur, cerca de Grancasa",
  mapsUrl:
    "https://www.google.com/maps/search/?api=1&query=Bar+Picasso+51+C.+de+Pablo+Ruiz+Picasso+51+50018+Zaragoza",

  // TEST NUMBER — not real. Swap in the real one only once the business approves the site.
  phone: "976 00 00 00",
  phoneLink: "tel:+34976000000",

  // Google rating summary (from their Google Maps page)
  rating: { score: "4,5", count: 158 },
  priceRange: "1–10 €",

  // Opening hours. Keys are JavaScript day numbers: 0 = domingo, 1 = lunes … 6 = sábado.
  hours: {
    0: ["07:00", "15:00"],
    1: ["06:00", "22:00"],
    2: ["06:00", "22:00"],
    3: ["06:00", "22:00"],
    4: ["06:00", "22:00"],
    5: ["06:00", "22:00"],
    6: ["07:00", "22:00"],
  },

  // Slides of "La carta" (also the round plates in the hero).
  // Colours: bg = background, ink = text colour, wordInk = the giant word,
  // ring = gold/wine ring + progress bar, star = decoration stars. All from the awning palette.
  // There is no official price list, so we show "precios en barra".
  // TODO: add real prices once the bar gives us its carta.
  menu: [
    {
      id: "tortilla",
      word: "TORTILLA",
      title: "Tortilla de patata",
      text: "La estrella de la carta. En tapa, o en bocadillo con chorizo.",
      note: "Tapa o bocadillo. Precio en barra.",
      img: "images/tortilla.webp",
      thumb: "images/tortilla-thumb.webp",
      alt: "Tapa de tortilla de patata en un plato, con pan al fondo",
      bg: "#d9a62e",
      ink: "#2a2827",
      wordInk: "#8e1c2e",
      ring: "#5e1424",
      star: "#8e1c2e",
    },
    {
      id: "pinchos",
      word: "PINCHOS",
      title: "Pinchos de anchoas, boquerones y aceitunas",
      text: "Los pinchos de barra de toda la vida, ideales para acompañar la caña.",
      note: "Los encuentras en la barra.",
      img: "images/pinchos.webp",
      thumb: "images/pinchos-thumb.webp",
      alt: "Bandejas de pinchos de anchoas, boquerones y aceitunas en la barra",
      bg: "#1f5a46",
      ink: "#fbf6ec",
      wordInk: "#f1dca0",
      ring: "#c9a24a",
      star: "#f1dca0",
    },
    {
      id: "huevos",
      word: "HUEVOS",
      title: "Huevos fritos con longaniza",
      text: "Con patatas fritas y mucho pan para mojar. Plato contundente y casero.",
      note: "Plato para comer sentado.",
      img: "images/huevos.webp",
      thumb: "images/huevos-thumb.webp",
      alt: "Plato de huevos fritos con longaniza y patatas fritas",
      bg: "#8e1c2e",
      ink: "#fbf6ec",
      wordInk: "#f1dca0",
      ring: "#c9a24a",
      star: "#f1dca0",
    },
    {
      id: "almuerzos",
      word: "ALMUERZO",
      title: "Almuerzos, bocadillos y raciones",
      text: "Raciones generosas y almuerzos de los de verdad. Aquí nadie se queda con hambre.",
      note: "Raciones generosas. Precio en barra.",
      img: "images/almuerzos.webp",
      thumb: "images/almuerzos-thumb.webp",
      alt: "Ración de patatas bravas con salsa en un plato",
      bg: "#f1e3c6",
      ink: "#2a2827",
      wordInk: "#8e1c2e",
      ring: "#8e1c2e",
      star: "#8e1c2e",
    },
    {
      id: "vermut",
      word: "VERMUT",
      title: "Vermut, cañas y tinto de verano",
      text: "Para el aperitivo en barra o en la terraza, con cerveza Ámbar de Zaragoza.",
      note: "Aperitivo en barra o terraza.",
      img: "images/tinto.webp",
      thumb: "images/tinto-thumb.webp",
      alt: "Dos vasos de tinto de verano con hielo, de la marca Ámbar",
      bg: "#5e1424",
      ink: "#fbf6ec",
      wordInk: "#c9a24a",
      ring: "#c9a24a",
      star: "#c9a24a",
    },
    {
      id: "cafe",
      word: "CAFÉ",
      title: "Café y desayunos",
      text: "Café con leche, cortado, tostadas, bollería y mantecados. Desde las 6:00 entre semana.",
      note: "Desayunos desde las 6:00.",
      img: "images/cafe.webp",
      thumb: "images/cafe-thumb.webp",
      alt: "Café con leche en taza blanca con un mantecado en un plato",
      bg: "#2a2827",
      ink: "#fbf6ec",
      wordInk: "#f1dca0",
      ring: "#c9a24a",
      star: "#c9a24a",
    },
  ],

  // The 3 cards under the dark band. color: cherry | mustard | green. goto = id of a "La carta" slide.
  // Prices: there is no official list, so every card says "Precio en barra".
  cards: [
    {
      goto: "tortilla", color: "cherry", tag: "Tapa", title: "Tortilla de patata",
      img: "images/tortilla.webp", alt: "Tapa de tortilla de patata en un plato, con pan al fondo",
      chips: [{ icon: "home", label: "Casero" }, { icon: "clock", label: "Desde las 6:00" }],
    },
    {
      goto: "huevos", color: "mustard", tag: "Almuerzo", title: "Huevos fritos con longaniza",
      img: "images/huevos.webp", alt: "Plato de huevos fritos con longaniza y patatas fritas",
      chips: [{ icon: "home", label: "Casero" }, { icon: "plate", label: "Plato contundente" }],
    },
    {
      goto: "pinchos", color: "green", tag: "Pincho", title: "Pinchos de anchoas",
      img: "images/pinchos.webp", alt: "Bandejas de pinchos de anchoas, boquerones y aceitunas en la barra",
      chips: [{ icon: "glass", label: "Con la caña" }, { icon: "clock", label: "En la barra" }],
    },
  ],

  // Real Google reviews (first name + initial only, for privacy).
  reviews: [
    { name: "Pilar P.", text: "¡Me encanta! Tanto la comida (Carmen tiene unas manos increíbles) como el trato. Ambos son encantadores. Te hacen sentir como en casa." },
    { name: "Álvaro A.", text: "Para mí ya se ha convertido en el bar de referencia en el barrio. Sin modernismos ni nada por el estilo. Cocina de verdad. Ya quedan poquitos sitios así en el Actur." },
    { name: "Jesús P.", text: "Bar de barrio muy concurrido, buenos desayunos y buenos pinchos. Los pinchos y raciones bien elaborados, la pareja que lleva el bar muy agradable." },
    { name: "Ángel P.", text: "Muy buena cocinera, raciones muy buenas, servicio inmejorable por parte de los dos." },
    { name: "Enrique P.", text: "Sitio maravilloso y encantador. Mucha calidad en los productos. Trato excelente por parte de un matrimonio que se esfuerza por que esté todo a tu gusto." },
    { name: "Javier C.", text: "Un lugar encantador. El ambiente muy familiar que te hace sentir muy cómodo. Una cocina estupenda." },
    { name: "Pedro C.", text: "Clásico bar de barrio, muy bien atendido y con buena variedad de tapas y raciones." },
    { name: "J. M.", text: "Todo buenísimo y un excelente servicio. Por menos de 20 € no encuentras esa consumición en ningún sitio." },
  ],

  email: {
    // Web3Forms sends to the inbox the access key was created with.
    to: "solarparadoxx01@gmail.com",
    // TODO: go to web3forms.com, enter the email above, and paste the access key here.
    // Empty = demo mode (shows what would be sent, nothing leaves the browser).
    web3formsKey: "",
  },
};

/* ---------- Small shared helpers ---------- */

const DAY_NAMES = ["Domingo", "Lunes", "Martes", "Miércoles", "Jueves", "Viernes", "Sábado"];

// "06:00" -> minutes since midnight (360)
function toMinutes(hhmm) {
  const [h, m] = hhmm.split(":").map(Number);
  return h * 60 + m;
}

// Is the bar open right now? (uses the visitor's clock; fine for a local bar)
function isOpenNow(date = new Date()) {
  const range = BAR.hours[date.getDay()];
  const now = date.getHours() * 60 + date.getMinutes();
  return now >= toMinutes(range[0]) && now < toMinutes(range[1]);
}

// Groups the days with identical hours: [{ label: "Lunes – Viernes", range: "06:00–22:00", days: [1..5] }, ...]
function groupedHours() {
  const order = [1, 2, 3, 4, 5, 6, 0]; // week starts on Monday
  const groups = [];
  order.forEach((d) => {
    const range = BAR.hours[d].join("–");
    const last = groups[groups.length - 1];
    if (last && last.range === range) last.days.push(d);
    else groups.push({ range, days: [d] });
  });
  return groups.map((g) => ({
    range: g.range,
    days: g.days,
    label:
      g.days.length === 1
        ? DAY_NAMES[g.days[0]]
        : DAY_NAMES[g.days[0]] + " – " + DAY_NAMES[g.days[g.days.length - 1]],
  }));
}
