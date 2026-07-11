/* ============================================================
   Kings Marbles & Granites Co. — Product Data
   ~500 products generated deterministically from real stone
   names. Each product carries a seed used to render a unique
   procedural texture (see texture.js).
   ============================================================ */

(() => {
  "use strict";
  const KM = window.KM = window.KM || {};

  /* --- tiny deterministic hash / PRNG ------------------------------ */
  function hash(str) {
    let h = 2166136261;
    for (let i = 0; i < str.length; i++) {
      h ^= str.charCodeAt(i);
      h = Math.imul(h, 16777619);
    }
    return (h >>> 0);
  }
  function mulberry32(a) {
    return function () {
      a |= 0; a = (a + 0x6D2B79F5) | 0;
      let t = Math.imul(a ^ (a >>> 15), 1 | a);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }

  /* --- base stone libraries ---------------------------------------- */
  /* [name, colourFamily, origin, basePrice ₹/sqft] */

  const MARBLES = [
    ["Makrana White", "White", "Rajasthan, India", 260],
    ["Makrana Albeta", "White", "Rajasthan, India", 340],
    ["Makrana Dungri", "White", "Rajasthan, India", 180],
    ["Ambaji White", "White", "Gujarat, India", 120],
    ["Banswara White", "White", "Rajasthan, India", 95],
    ["Panda White", "White", "Vietnam", 480],
    ["Statuario", "White", "Carrara, Italy", 1450],
    ["Statuario Venato", "White", "Carrara, Italy", 1650],
    ["Carrara Bianco", "White", "Carrara, Italy", 850],
    ["Calacatta Oro", "Gold", "Tuscany, Italy", 1850],
    ["Calacatta Borghini", "White", "Tuscany, Italy", 2100],
    ["Michelangelo", "White", "Italy", 980],
    ["Bianco Dolomiti", "White", "Turkey", 520],
    ["Volakas", "White", "Greece", 560],
    ["Thassos White", "White", "Greece", 720],
    ["Crema Marfil", "Beige", "Alicante, Spain", 420],
    ["Botticino Classico", "Beige", "Brescia, Italy", 460],
    ["Wonder Beige", "Beige", "Rajasthan, India", 110],
    ["Katni Beige", "Beige", "Madhya Pradesh, India", 90],
    ["Sawar Beige", "Beige", "Rajasthan, India", 85],
    ["Burberry Beige", "Beige", "Turkey", 380],
    ["Ita Gold", "Gold", "Rajasthan, India", 130],
    ["Golden Portoro", "Gold", "Italy", 1250],
    ["Golden Spider", "Gold", "Greece", 540],
    ["Dyna Beige", "Beige", "Oman", 470],
    ["Bottochino Fiorito", "Beige", "Italy", 510],
    ["Silver Travertine", "Grey", "Turkey", 440],
    ["Classic Travertine", "Beige", "Turkey", 390],
    ["Roman Travertine", "Beige", "Tivoli, Italy", 620],
    ["Armani Grey", "Grey", "Italy", 690],
    ["Bvlgari Grey", "Grey", "Turkey", 560],
    ["Pietra Grey", "Grey", "Iran", 480],
    ["Milano Grey", "Grey", "Italy", 520],
    ["Fior Di Bosco", "Grey", "Italy", 740],
    ["Tundra Grey", "Grey", "Turkey", 360],
    ["Nero Marquina", "Black", "Basque, Spain", 640],
    ["Black Portoro", "Black", "Liguria, Italy", 1550],
    ["Grand Antique", "Black", "France", 1750],
    ["Emperador Dark", "Brown", "Murcia, Spain", 520],
    ["Emperador Light", "Brown", "Spain", 460],
    ["Fantasy Brown", "Brown", "Rajasthan, India", 240],
    ["Bidasar Brown", "Brown", "Rajasthan, India", 190],
    ["Bidasar Green", "Green", "Rajasthan, India", 210],
    ["Rainforest Green", "Green", "Rajasthan, India", 230],
    ["Rainforest Brown", "Brown", "Rajasthan, India", 220],
    ["Verde Guatemala", "Green", "India", 260],
    ["Rosso Levanto", "Red", "Turkey", 580],
    ["Rosso Verona", "Red", "Verona, Italy", 490],
    ["Rosa Portogallo", "Pink", "Portugal", 530],
    ["Pink Onyx", "Pink", "Iran", 890],
  ];

  const GRANITES = [
    ["Absolute Black", "Black", "Karnataka, India", 210],
    ["Premium Black", "Black", "Karnataka, India", 240],
    ["Black Galaxy", "Black", "Andhra Pradesh, India", 260],
    ["Black Pearl", "Black", "Andhra Pradesh, India", 190],
    ["Titanium Black", "Black", "Karnataka, India", 175],
    ["Magic Black", "Black", "Tamil Nadu, India", 150],
    ["Fish Black", "Black", "Karnataka, India", 120],
    ["Rajasthan Black", "Black", "Rajasthan, India", 110],
    ["Steel Grey", "Grey", "Andhra Pradesh, India", 140],
    ["Sira Grey", "Grey", "Karnataka, India", 95],
    ["Sadarali Grey", "Grey", "Karnataka, India", 90],
    ["Ash Grey", "Grey", "Tamil Nadu, India", 85],
    ["Bianco Antico", "Grey", "Brazil", 420],
    ["Tan Brown", "Brown", "Telangana, India", 130],
    ["Coffee Brown", "Brown", "Telangana, India", 125],
    ["Icon Brown", "Brown", "Karnataka, India", 145],
    ["Desert Brown", "Brown", "Rajasthan, India", 105],
    ["Kashmir White", "White", "Tamil Nadu, India", 180],
    ["New Kashmir White", "White", "Tamil Nadu, India", 160],
    ["Colonial White", "White", "Tamil Nadu, India", 195],
    ["Alaska White", "White", "Brazil", 380],
    ["Alaska Gold", "Gold", "Brazil", 360],
    ["River White", "White", "Andhra Pradesh, India", 175],
    ["Moon White", "White", "Andhra Pradesh, India", 150],
    ["Viscon White", "White", "Andhra Pradesh, India", 140],
    ["P White", "White", "Andhra Pradesh, India", 95],
    ["Ivory Fantasy", "Beige", "Rajasthan, India", 120],
    ["Crystal Yellow", "Gold", "Rajasthan, India", 90],
    ["Tiger Skin", "Gold", "Rajasthan, India", 100],
    ["Imperial Red", "Red", "Tamil Nadu, India", 220],
    ["Ruby Red", "Red", "Rajasthan, India", 160],
    ["Lakha Red", "Red", "Rajasthan, India", 240],
    ["Jhansi Red", "Red", "Uttar Pradesh, India", 130],
    ["Chima Pink", "Pink", "Rajasthan, India", 80],
    ["Rosy Pink", "Pink", "Rajasthan, India", 85],
    ["Hassan Green", "Green", "Karnataka, India", 170],
    ["Kuppam Green", "Green", "Andhra Pradesh, India", 190],
    ["French Green", "Green", "Karnataka, India", 210],
    ["Himalayan Blue", "Blue", "Andhra Pradesh, India", 230],
    ["Vizag Blue", "Blue", "Andhra Pradesh, India", 200],
    ["Lavender Blue", "Blue", "Andhra Pradesh, India", 185],
    ["SK Blue", "Blue", "Andhra Pradesh, India", 260],
    ["Paradiso Classic", "Multicolour", "Tamil Nadu, India", 150],
    ["Paradiso Bash", "Multicolour", "Tamil Nadu, India", 140],
    ["Indian Aurora", "Multicolour", "Tamil Nadu, India", 165],
    ["Kanakpura Multi", "Multicolour", "Karnataka, India", 115],
  ];

  const EXOTICS = [ /* Quartzite & Onyx — book-matched luxury slabs */
    ["Taj Mahal Quartzite", "Beige", "Brazil", 1450],
    ["Perla Venata", "Beige", "Brazil", 1350],
    ["Sea Pearl Quartzite", "Green", "Brazil", 1150],
    ["Azul Macaubas", "Blue", "Brazil", 2400],
    ["Patagonia Granite", "Multicolour", "Argentina", 2600],
    ["Fusion Quartzite", "Multicolour", "Brazil", 1900],
    ["Cristallo Quartzite", "White", "Brazil", 1700],
    ["White Onyx", "White", "Iran", 1200],
    ["Green Onyx", "Green", "Iran", 980],
    ["Honey Onyx", "Gold", "Turkey", 1050],
    ["Amber Onyx", "Gold", "Iran", 1150],
    ["Rainbow Onyx", "Multicolour", "Iran", 1600],
    ["Smoke Onyx", "Grey", "Iran", 890],
    ["Lemon Ice Quartzite", "White", "Brazil", 1300],
    ["Explosion Blue", "Blue", "Brazil", 2200],
  ];

  const FINISHES_STONE = ["Polished", "Honed", "Leathered", "Flamed"];
  const FINISHES_EXOTIC = ["Polished", "Honed", "Book-Matched"];

  /* --- tiles -------------------------------------------------------- */
  const TILE_SERIES = [
    ["Glacier", "White"], ["Alpine Frost", "White"], ["Ivory Sand", "Beige"],
    ["Desert Dune", "Beige"], ["Urban Ash", "Grey"], ["Slate Storm", "Grey"],
    ["Basalt Night", "Black"], ["Ebony Matt", "Black"], ["Terra Rossa", "Red"],
    ["Walnut Wood", "Brown"], ["Teak Plank", "Brown"], ["Jade Mist", "Green"],
    ["Ocean Wave", "Blue"], ["Golden Hour", "Gold"], ["Pearl Lustre", "White"],
    ["Concrete Loft", "Grey"], ["Moroccan Star", "Multicolour"], ["Azulejo Bloom", "Blue"],
    ["Hex Carbon", "Black"], ["Calacatta Look", "White"],
  ];
  const TILE_TYPES = [
    ["Vitrified Floor Tile", "600 × 600 mm", 48],
    ["Vitrified Floor Tile", "800 × 800 mm", 62],
    ["Glazed Wall Tile", "300 × 600 mm", 38],
    ["Porcelain Slab", "800 × 1600 mm", 145],
    ["Full-Body Parking Tile", "300 × 300 mm", 42],
  ];

  /* --- sanitary ------------------------------------------------------ */
  /* [model, type, shapeKey, colour, price ₹/pc] */
  const SANITARY = [
    ["Aqua Crest", "One-Piece Toilet", "wc", "Glossy White", 14500],
    ["Aqua Crest S", "One-Piece Toilet", "wc", "Glossy White", 16800],
    ["Regale", "One-Piece Toilet", "wc", "Matt Black", 24500],
    ["Coronet", "One-Piece Toilet", "wc", "Glossy White", 12200],
    ["Nimbus", "One-Piece Toilet", "wc", "Ivory", 13400],
    ["Zenith Wall-Hung", "Wall-Hung WC", "wallhung", "Glossy White", 18900],
    ["Zenith Rimless", "Wall-Hung WC", "wallhung", "Glossy White", 21500],
    ["Onyx Wall-Hung", "Wall-Hung WC", "wallhung", "Matt Black", 27800],
    ["Vela", "Wall-Hung WC", "wallhung", "Matt Grey", 23600],
    ["Lily Round", "Counter-Top Basin", "basinround", "Glossy White", 6800],
    ["Lily Round Noir", "Counter-Top Basin", "basinround", "Matt Black", 8900],
    ["Lotus Vessel", "Counter-Top Basin", "basinround", "Glossy White", 7400],
    ["Petal Oval", "Counter-Top Basin", "basinoval", "Glossy White", 7900],
    ["Petal Oval Gold", "Counter-Top Basin", "basinoval", "White & Gold", 12800],
    ["Cube Edge", "Counter-Top Basin", "basinrect", "Glossy White", 8200],
    ["Cube Edge Noir", "Counter-Top Basin", "basinrect", "Matt Black", 10400],
    ["Marble-Art Basin", "Stone Basin", "basinround", "Carved Marble", 18500],
    ["River-Stone Basin", "Stone Basin", "basinoval", "Natural Stone", 21000],
    ["Classica Pedestal", "Pedestal Basin", "pedestal", "Glossy White", 5600],
    ["Classica Mini", "Pedestal Basin", "pedestal", "Glossy White", 4800],
    ["Heritage Pedestal", "Pedestal Basin", "pedestal", "Ivory", 6900],
    ["Half-Round Pedestal", "Half-Pedestal Basin", "pedestal", "Glossy White", 5200],
    ["Serena Soak", "Freestanding Bathtub", "bathtub", "Glossy White", 68000],
    ["Serena Oval", "Freestanding Bathtub", "bathtub", "Glossy White", 74000],
    ["Onda Curve", "Freestanding Bathtub", "bathtub", "Matt White", 85000],
    ["Riva Corner", "Built-In Bathtub", "bathtub", "Glossy White", 46000],
    ["Cascada Panel", "Shower Panel", "shower", "Mirror Chrome", 28500],
    ["Cascada Rain", "Rain Shower Set", "shower", "Chrome", 12400],
    ["Cascada Rain Gold", "Rain Shower Set", "shower", "Brushed Gold", 19800],
    ["Monsoon 8\"", "Overhead Shower", "shower", "Chrome", 4200],
    ["Prime Basin Mixer", "Basin Mixer Tap", "faucet", "Chrome", 5400],
    ["Prime Tall Mixer", "Tall Basin Mixer", "faucet", "Chrome", 6800],
    ["Prime Noir Mixer", "Basin Mixer Tap", "faucet", "Matt Black", 8200],
    ["Aurum Mixer", "Basin Mixer Tap", "faucet", "Brushed Gold", 11500],
    ["Wall Mixer 3-in-1", "Wall Mixer", "faucet", "Chrome", 7600],
    ["Pillar Cock Classic", "Pillar Tap", "faucet", "Chrome", 2200],
    ["Sensor Tap Auto", "Sensor Tap", "faucet", "Chrome", 9800],
    ["Metro Urinal", "Urinal", "urinal", "Glossy White", 6400],
    ["Metro Sensor Urinal", "Urinal", "urinal", "Glossy White", 13800],
    ["Slim Cistern", "Concealed Cistern", "cistern", "White", 8600],
    ["Slim Plate Gold", "Flush Plate", "cistern", "Brushed Gold", 4400],
    ["Kitchen Quartz Sink", "Kitchen Sink", "sink", "Granite Black", 9800],
    ["Kitchen Quartz Sand", "Kitchen Sink", "sink", "Sand Beige", 9400],
    ["Steel Handmade Sink", "Kitchen Sink", "sink", "Brushed Steel", 11800],
    ["Floor Drain Square", "Floor Drain", "drain", "Steel", 950],
  ];

  /* --- generator ----------------------------------------------------- */
  const products = [];
  let uid = 0;

  function push(p) {
    p.id = "km-" + (++uid);
    p.seed = hash(p.name + "|" + (p.finish || p.type || "") + "|" + p.category);
    const rnd = mulberry32(p.seed);
    p.popular = rnd() > 0.72;
    p.new = rnd() > 0.85;
    products.push(p);
  }

  function priceFor(base, finish, rnd) {
    const mult = { "Polished": 1, "Honed": 0.94, "Leathered": 1.12, "Flamed": 0.9, "Book-Matched": 1.35 }[finish] || 1;
    const p = Math.round(base * mult * (0.92 + rnd() * 0.16) / 5) * 5;
    return p;
  }

  MARBLES.forEach(([name, colour, origin, base]) => {
    FINISHES_STONE.forEach((finish) => {
      const rnd = mulberry32(hash(name + finish));
      if (finish === "Flamed" && rnd() > 0.45) return; // flamed marble is uncommon
      push({
        name, category: "Marble", colour, origin, finish,
        price: priceFor(base, finish, rnd),
        unit: "sqft",
        thickness: rnd() > 0.5 ? "18 mm" : "16 mm",
        size: rnd() > 0.5 ? "Slab · 9 × 6 ft" : "Slab · 8 × 5 ft",
        imported: !origin.includes("India"),
      });
    });
  });

  GRANITES.forEach(([name, colour, origin, base]) => {
    FINISHES_STONE.forEach((finish) => {
      const rnd = mulberry32(hash(name + finish));
      push({
        name, category: "Granite", colour, origin, finish,
        price: priceFor(base, finish, rnd),
        unit: "sqft",
        thickness: rnd() > 0.55 ? "20 mm" : "18 mm",
        size: rnd() > 0.5 ? "Slab · 9 × 3 ft" : "Slab · 10 × 3 ft",
        imported: !origin.includes("India"),
      });
    });
  });

  EXOTICS.forEach(([name, colour, origin, base]) => {
    FINISHES_EXOTIC.forEach((finish) => {
      const rnd = mulberry32(hash(name + finish));
      push({
        name, category: "Quartzite & Onyx", colour, origin, finish,
        price: priceFor(base, finish, rnd),
        unit: "sqft",
        thickness: "20 mm",
        size: "Slab · 10 × 6 ft",
        imported: true,
      });
    });
  });

  TILE_SERIES.forEach(([series, colour]) => {
    TILE_TYPES.forEach(([type, size, base], ti) => {
      const rnd = mulberry32(hash(series + type));
      if (rnd() > 0.8) return; // not every series in every format
      const gloss = rnd() > 0.5 ? "Glossy" : "Matt";
      push({
        name: series + " " + gloss,
        category: "Tiles", colour,
        origin: "Morbi, Gujarat",
        finish: gloss,
        type,
        price: Math.round(base * (0.9 + rnd() * 0.3)),
        unit: "sqft",
        thickness: ti === 3 ? "9 mm" : "8 mm",
        size,
        imported: false,
      });
    });
  });

  SANITARY.forEach(([model, type, shape, colour, price]) => {
    const colourFamily =
      /Black/.test(colour) ? "Black" :
      /Gold/.test(colour) ? "Gold" :
      /Grey|Steel|Chrome/.test(colour) ? "Grey" :
      /Beige|Ivory|Sand/.test(colour) ? "Beige" : "White";
    push({
      name: model,
      category: "Sanitary", colour: colourFamily,
      finishLabel: colour,
      origin: "India",
      type, shape,
      price, unit: "pc",
      size: "—",
      imported: false,
    });
  });

  /* --- public API ---------------------------------------------------- */
  KM.PRODUCTS = products;
  KM.CATEGORIES = ["Marble", "Granite", "Quartzite & Onyx", "Tiles", "Sanitary"];
  KM.COLOURS = ["White", "Beige", "Grey", "Black", "Brown", "Green", "Red", "Pink", "Blue", "Gold", "Multicolour"];
  KM.hash = hash;
  KM.mulberry32 = mulberry32;

  KM.formatPrice = (p) =>
    "₹" + p.price.toLocaleString("en-IN") + (p.unit === "sqft" ? " / sq.ft" : " / piece");

  KM.CONTACT = {
    phone: "098806 48940",
    phoneIntl: "919880648940",
    address: "Kulai, Hosabettu, Mangaluru, Karnataka 575019",
    hours: "Mon – Sat · 9:00 AM – 8:00 PM",
    mapsUrl: "https://www.google.com/maps/search/?api=1&query=Kings+Marbles+And+Granites+Co.+Kulai+Hosabettu+Mangaluru",
  };
})();
