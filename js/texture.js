/* ============================================================
   Kings Marbles & Granites Co. — Procedural Stone Textures
   Every product gets a unique SVG texture generated from its
   seed (feTurbulence veining / speckle), encoded as a data URI
   and cached. Vector = crisp at any size, zero network cost.
   ============================================================ */

(() => {
  "use strict";
  const KM = window.KM = window.KM || {};

  const W = 720, H = 540;
  const cache = new Map();

  /* [light, dark, veinPrimary, veinSecondary] per colour family */
  const STONE_PALETTES = {
    White:       ["#f7f5f0", "#e6e2d8", "#8d8878", "#c0bab0"],
    Beige:       ["#eee3cd", "#d8c7a6", "#a2895d", "#c9b58d"],
    Grey:        ["#dcdad6", "#b5b2ac", "#6c6862", "#918d86"],
    Black:       ["#2e2e31", "#101012", "#d9d6cf", "#5a5a5e"],
    Brown:       ["#96755a", "#5c4130", "#e0d0b2", "#38271c"],
    Green:       ["#6d8273", "#3a5244", "#dae3d6", "#243a2e"],
    Red:         ["#93413a", "#5c231d", "#ecdccb", "#3d1613"],
    Pink:        ["#e0bdb5", "#c08e85", "#f6ece6", "#96655c"],
    Blue:        ["#61758c", "#33455b", "#d3dde8", "#22303f"],
    Gold:        ["#e0c186", "#b98f4e", "#f7ecd3", "#8a6530"],
    Multicolour: ["#8f8468", "#4c5a4a", "#e6d9bd", "#68402c"],
  };

  const esc = (s) => encodeURIComponent(s).replace(/'/g, "%27");
  const uri = (svg) => "data:image/svg+xml;charset=utf-8," + esc(svg);

  function svgOpen() {
    return `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}">`;
  }
  /* soft edge shading so slabs feel lit, not flat */
  function vignette(op = 0.28) {
    return `<radialGradient id="vg" cx="50%" cy="42%" r="75%">
      <stop offset="60%" stop-color="#000" stop-opacity="0"/>
      <stop offset="100%" stop-color="#000" stop-opacity="${op}"/>
    </radialGradient><rect width="${W}" height="${H}" fill="url(#vg)"/>`;
  }
  function sheen() {
    return `<linearGradient id="sh" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0%" stop-color="#fff" stop-opacity="0.14"/>
      <stop offset="45%" stop-color="#fff" stop-opacity="0"/>
      <stop offset="100%" stop-color="#000" stop-opacity="0.10"/>
    </linearGradient><rect width="${W}" height="${H}" fill="url(#sh)"/>`;
  }

  /* thresholded turbulence → vein layer */
  function veinFilter(id, seed, fx, fy, oct, sharp, cut) {
    return `<filter id="${id}" x="-20%" y="-20%" width="140%" height="140%">
      <feTurbulence type="fractalNoise" baseFrequency="${fx} ${fy}" numOctaves="${oct}" seed="${seed}" stitchTiles="stitch"/>
      <feColorMatrix type="matrix" values="0 0 0 0 0  0 0 0 0 0  0 0 0 0 0  ${sharp} ${sharp} ${sharp} 0 ${cut}"/>
    </filter>`;
  }
  function veinRect(filterId, color, opacity, rot, cx = W / 2, cy = H / 2) {
    return `<g transform="rotate(${rot} ${cx} ${cy})">
      <rect x="${-W * 0.35}" y="${-H * 0.35}" width="${W * 1.7}" height="${H * 1.7}"
        filter="url(#${filterId})" fill="${color}" opacity="${opacity}"
        style="color:${color}"/>
    </g>`;
  }

  /* NOTE: the thresholded filter outputs black with alpha; recolour by
     compositing a flood inside the filter instead. */
  function veinFilterColoured(id, seed, fx, fy, oct, sharp, cut, color) {
    return `<filter id="${id}" x="-20%" y="-20%" width="140%" height="140%">
      <feTurbulence type="fractalNoise" baseFrequency="${fx} ${fy}" numOctaves="${oct}" seed="${seed}" stitchTiles="stitch" result="n"/>
      <feColorMatrix in="n" type="matrix"
        values="0 0 0 0 0  0 0 0 0 0  0 0 0 0 0  ${sharp} ${sharp} ${sharp} 0 ${cut}" result="mask"/>
      <feFlood flood-color="${color}" result="c"/>
      <feComposite in="c" in2="mask" operator="in"/>
    </filter>`;
  }

  /* ---------------- MARBLE ---------------- */
  function marble(seed, pal, rnd) {
    const rot1 = Math.round(-25 + rnd() * 50);
    const rot2 = rot1 + Math.round(60 + rnd() * 40) * (rnd() > 0.5 ? 1 : -1);
    const f1 = (0.004 + rnd() * 0.005).toFixed(4);
    const f1y = (0.009 + rnd() * 0.007).toFixed(4);
    const f2 = (0.010 + rnd() * 0.008).toFixed(4);
    return svgOpen() + `<defs>
      <linearGradient id="bg" x1="0" y1="0" x2="1" y2="0.9">
        <stop offset="0%" stop-color="${pal[0]}"/>
        <stop offset="55%" stop-color="${pal[1]}"/>
        <stop offset="100%" stop-color="${pal[0]}"/>
      </linearGradient>
      ${veinFilterColoured("v1", seed % 997, f1, f1y, 4, 8, -4.6, pal[2])}
      ${veinFilterColoured("v2", (seed * 7) % 991, f2, f2, 4, 6, -3.6, pal[3])}
      ${veinFilterColoured("gr", (seed * 13) % 983, 0.35, 0.35, 2, 1.2, -1.4, pal[3])}
    </defs>
    <rect width="${W}" height="${H}" fill="url(#bg)"/>
    ${veinRect("v2", pal[3], 0.35, rot2)}
    ${veinRect("v1", pal[2], 0.85, rot1)}
    ${veinRect("gr", pal[3], 0.05, 0)}
    ${sheen()}${vignette()}</svg>`;
  }

  /* ---------------- GRANITE ---------------- */
  function granite(seed, pal, rnd) {
    const bf = (0.55 + rnd() * 0.35).toFixed(2);
    const bf2 = (0.18 + rnd() * 0.12).toFixed(2);
    return svgOpen() + `<defs>
      <linearGradient id="bg" x1="0" y1="0" x2="1" y2="1">
        <stop offset="0%" stop-color="${pal[1]}"/>
        <stop offset="100%" stop-color="${pal[0]}"/>
      </linearGradient>
      ${veinFilterColoured("s1", seed % 997, bf, bf, 2, 5, -2.9, pal[2])}
      ${veinFilterColoured("s2", (seed * 3) % 991, bf, bf, 2, 5, -3.1, pal[3])}
      ${veinFilterColoured("mot", (seed * 11) % 983, bf2, bf2, 3, 3, -1.8, pal[1])}
    </defs>
    <rect width="${W}" height="${H}" fill="url(#bg)"/>
    ${veinRect("mot", pal[1], 0.5, 0)}
    ${veinRect("s2", pal[3], 0.75, 0)}
    ${veinRect("s1", pal[2], 0.6, 0)}
    ${sheen()}${vignette(0.34)}</svg>`;
  }

  /* ---------------- ONYX / QUARTZITE ---------------- */
  function exotic(seed, pal, rnd) {
    const rot = Math.round(-14 + rnd() * 28);
    const fy = (0.014 + rnd() * 0.012).toFixed(4);
    return svgOpen() + `<defs>
      <linearGradient id="bg" x1="0" y1="0" x2="0.2" y2="1">
        <stop offset="0%" stop-color="${pal[0]}"/>
        <stop offset="50%" stop-color="${pal[1]}"/>
        <stop offset="100%" stop-color="${pal[0]}"/>
      </linearGradient>
      ${veinFilterColoured("b1", seed % 997, 0.0022, fy, 3, 4, -2.2, pal[2])}
      ${veinFilterColoured("b2", (seed * 5) % 991, 0.004, (fy * 1.6), 4, 7, -4.0, pal[3])}
      ${veinFilterColoured("wisp", (seed * 17) % 983, 0.012, 0.012, 4, 8, -4.8, pal[2])}
    </defs>
    <rect width="${W}" height="${H}" fill="url(#bg)"/>
    ${veinRect("b1", pal[2], 0.7, rot)}
    ${veinRect("b2", pal[3], 0.5, rot)}
    ${veinRect("wisp", pal[2], 0.8, rot + 74)}
    ${sheen()}${vignette(0.24)}</svg>`;
  }

  /* ---------------- TILES ---------------- */
  function tile(seed, pal, rnd, p) {
    const n = p.name.toLowerCase();
    if (/wood|plank|teak|walnut/.test(n)) {
      /* wood-look plank grain */
      return svgOpen() + `<defs>
        <linearGradient id="bg" x1="0" y1="0" x2="1" y2="0">
          <stop offset="0%" stop-color="${pal[0]}"/><stop offset="100%" stop-color="${pal[1]}"/>
        </linearGradient>
        ${veinFilterColoured("g1", seed % 997, 0.003, 0.09, 4, 5, -2.8, pal[3])}
        ${veinFilterColoured("g2", (seed * 3) % 991, 0.006, 0.16, 4, 7, -4.2, pal[2])}
      </defs>
      <rect width="${W}" height="${H}" fill="url(#bg)"/>
      <g transform="rotate(90 ${W / 2} ${H / 2})">${veinRect("g1", pal[3], 0.55, 0)}${veinRect("g2", pal[2], 0.4, 0)}</g>
      <g stroke="#00000030" stroke-width="3">
        <line x1="${W * 0.33}" y1="0" x2="${W * 0.33}" y2="${H}"/>
        <line x1="${W * 0.66}" y1="0" x2="${W * 0.66}" y2="${H}"/>
      </g>${sheen()}${vignette(0.2)}</svg>`;
    }
    if (/moroccan|star|azulejo|hex/.test(n)) {
      /* geometric pattern tile */
      const c1 = pal[1], c2 = pal[0], acc = pal[2];
      const cell = 90;
      let motif;
      if (/hex/.test(n)) {
        motif = `<polygon points="45,6 81,27 81,63 45,84 9,63 9,27" fill="${c1}" stroke="${acc}" stroke-width="3"/>`;
      } else if (/star/.test(n)) {
        motif = `<rect width="${cell}" height="${cell}" fill="${c1}"/>
          <path d="M45 8 L56 34 L82 45 L56 56 L45 82 L34 56 L8 45 L34 34 Z" fill="${c2}" stroke="${acc}" stroke-width="2"/>`;
      } else {
        motif = `<rect width="${cell}" height="${cell}" fill="${c2}"/>
          <circle cx="0" cy="0" r="34" fill="${c1}"/><circle cx="${cell}" cy="0" r="34" fill="${c1}"/>
          <circle cx="0" cy="${cell}" r="34" fill="${c1}"/><circle cx="${cell}" cy="${cell}" r="34" fill="${c1}"/>
          <circle cx="45" cy="45" r="16" fill="${acc}"/>`;
      }
      return svgOpen() + `<defs><pattern id="pt" width="${cell}" height="${cell}" patternUnits="userSpaceOnUse">
        <rect width="${cell}" height="${cell}" fill="${c2}"/>${motif}</pattern></defs>
      <rect width="${W}" height="${H}" fill="url(#pt)"/>${sheen()}${vignette(0.18)}</svg>`;
    }
    /* stone / concrete look — soft marble variant with grout hint */
    const soft = marble(seed, pal, rnd);
    return soft;
  }

  /* ---------------- SANITARY (illustrations) ---------------- */
  function ceramicGrad(id, dark) {
    return dark
      ? `<linearGradient id="${id}" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stop-color="#4a4a4e"/><stop offset="45%" stop-color="#232326"/><stop offset="100%" stop-color="#0f0f11"/>
        </linearGradient>`
      : `<linearGradient id="${id}" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stop-color="#ffffff"/><stop offset="55%" stop-color="#eef0f2"/><stop offset="100%" stop-color="#c9ced4"/>
        </linearGradient>`;
  }
  function metalGrad(id, gold) {
    return gold
      ? `<linearGradient id="${id}" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stop-color="#f0d9a5"/><stop offset="50%" stop-color="#c9a25e"/><stop offset="100%" stop-color="#8f6c33"/>
        </linearGradient>`
      : `<linearGradient id="${id}" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stop-color="#f4f6f8"/><stop offset="50%" stop-color="#b9c0c7"/><stop offset="100%" stop-color="#7d848c"/>
        </linearGradient>`;
  }

  const SHAPES = {
    wc: (f, m) => `
      <ellipse cx="360" cy="452" rx="150" ry="22" fill="#000" opacity="0.14"/>
      <path d="M282 210 h156 v96 q0 12 -12 12 h-30 v18 q66 10 66 66 0 52 -102 52 -102 0 -102 -52 0-56 66-66 v-18 h-30 q-12 0 -12-12 z" fill="url(#${f})"/>
      <rect x="292" y="150" width="136" height="70" rx="10" fill="url(#${f})"/>
      <rect x="330" y="166" width="60" height="12" rx="6" fill="url(#${m})"/>
      <ellipse cx="360" cy="330" rx="74" ry="30" fill="#00000018"/>`,
    wallhung: (f, m) => `
      <rect x="240" y="120" width="240" height="42" rx="8" fill="url(#${m})" opacity="0.5"/>
      <ellipse cx="360" cy="452" rx="140" ry="20" fill="#000" opacity="0.12"/>
      <path d="M270 180 h180 v70 q0 90 -90 90 -90 0 -90 -90 z" fill="url(#${f})"/>
      <ellipse cx="360" cy="196" rx="76" ry="26" fill="#00000015"/>
      <rect x="316" y="132" width="88" height="18" rx="9" fill="url(#${m})"/>`,
    basinround: (f, m) => `
      <ellipse cx="360" cy="440" rx="170" ry="20" fill="#000" opacity="0.13"/>
      <rect x="170" y="356" width="380" height="26" rx="6" fill="#3a3128"/>
      <path d="M250 250 a110 92 0 0 0 220 0 z" fill="url(#${f})" transform="translate(0,106)"/>
      <ellipse cx="360" cy="356" rx="110" ry="34" fill="url(#${f})"/>
      <ellipse cx="360" cy="356" rx="92" ry="25" fill="#00000020"/>
      <rect x="352" y="240" width="16" height="70" rx="8" fill="url(#${m})"/>
      <path d="M360 244 q0 -26 30 -26 h10" stroke="url(#${m})" stroke-width="14" fill="none" stroke-linecap="round"/>`,
    basinoval: (f, m) => `
      <ellipse cx="360" cy="440" rx="180" ry="20" fill="#000" opacity="0.13"/>
      <rect x="150" y="360" width="420" height="26" rx="6" fill="#3a3128"/>
      <ellipse cx="360" cy="340" rx="150" ry="52" fill="url(#${f})"/>
      <ellipse cx="360" cy="332" rx="126" ry="36" fill="#00000020"/>
      <rect x="352" y="226" width="16" height="70" rx="8" fill="url(#${m})"/>
      <path d="M360 230 q0 -26 30 -26 h10" stroke="url(#${m})" stroke-width="14" fill="none" stroke-linecap="round"/>`,
    basinrect: (f, m) => `
      <ellipse cx="360" cy="440" rx="180" ry="20" fill="#000" opacity="0.13"/>
      <rect x="150" y="362" width="420" height="26" rx="6" fill="#3a3128"/>
      <rect x="212" y="292" width="296" height="80" rx="14" fill="url(#${f})"/>
      <rect x="232" y="300" width="256" height="52" rx="10" fill="#00000020"/>
      <rect x="352" y="196" width="16" height="72" rx="8" fill="url(#${m})"/>
      <path d="M360 200 q0 -26 30 -26 h10" stroke="url(#${m})" stroke-width="14" fill="none" stroke-linecap="round"/>`,
    pedestal: (f, m) => `
      <ellipse cx="360" cy="470" rx="130" ry="18" fill="#000" opacity="0.13"/>
      <path d="M322 260 h76 l-14 200 q0 14 -24 14 -24 0 -24 -14 z" fill="url(#${f})"/>
      <ellipse cx="360" cy="238" rx="128" ry="42" fill="url(#${f})"/>
      <ellipse cx="360" cy="232" rx="104" ry="30" fill="#00000018"/>
      <rect x="352" y="136" width="16" height="60" rx="8" fill="url(#${m})"/>`,
    bathtub: (f, m) => `
      <ellipse cx="360" cy="460" rx="230" ry="22" fill="#000" opacity="0.13"/>
      <path d="M130 250 q0 -24 26 -24 h408 q26 0 26 24 l-18 110 q-8 60 -70 60 h-284 q-62 0 -70 -60 z" fill="url(#${f})"/>
      <ellipse cx="360" cy="252" rx="216" ry="34" fill="#00000015"/>
      <rect x="176" y="416" width="26" height="34" rx="8" fill="url(#${f})"/>
      <rect x="518" y="416" width="26" height="34" rx="8" fill="url(#${f})"/>
      <path d="M560 200 v-58 q0 -22 -24 -22 h-14" stroke="url(#${m})" stroke-width="14" fill="none" stroke-linecap="round"/>`,
    shower: (f, m) => `
      <rect x="352" y="96" width="16" height="60" fill="url(#${m})"/>
      <rect x="260" y="150" width="200" height="22" rx="11" fill="url(#${m})"/>
      <g stroke="#9fb5c6" stroke-width="5" stroke-linecap="round" opacity="0.75">
        ${Array.from({ length: 9 }, (_, i) => `<line x1="${282 + i * 22}" y1="188" x2="${276 + i * 22}" y2="420"/>`).join("")}
      </g>
      <ellipse cx="356" cy="452" rx="150" ry="16" fill="#000" opacity="0.12"/>`,
    faucet: (f, m) => `
      <ellipse cx="360" cy="448" rx="150" ry="18" fill="#000" opacity="0.13"/>
      <rect x="180" y="424" width="360" height="22" rx="6" fill="#3a3128"/>
      <rect x="330" y="270" width="60" height="158" rx="14" fill="url(#${m})"/>
      <path d="M360 276 q0 -60 66 -60 q56 0 56 44 v20" stroke="url(#${m})" stroke-width="26" fill="none" stroke-linecap="round"/>
      <rect x="468" y="278" width="28" height="16" rx="6" fill="url(#${m})"/>
      <rect x="332" y="240" width="56" height="22" rx="10" fill="url(#${m})"/>
      <path d="M482 300 q0 34 -4 44" stroke="#bcd3e2" stroke-width="7" stroke-linecap="round" opacity="0.8"/>`,
    urinal: (f, m) => `
      <path d="M280 140 h160 v130 q0 110 -80 110 -80 0 -80 -110 z" fill="url(#${f})"/>
      <ellipse cx="360" cy="196" rx="56" ry="60" fill="#00000018"/>
      <rect x="330" y="108" width="60" height="20" rx="10" fill="url(#${m})"/>
      <ellipse cx="360" cy="430" rx="110" ry="14" fill="#000" opacity="0.1"/>`,
    cistern: (f, m) => `
      <rect x="260" y="150" width="200" height="270" rx="16" fill="url(#${f})"/>
      <rect x="286" y="180" width="148" height="88" rx="10" fill="url(#${m})"/>
      <rect x="300" y="196" width="56" height="56" rx="8" fill="#ffffff90"/>
      <rect x="366" y="196" width="56" height="56" rx="8" fill="#ffffff60"/>
      <ellipse cx="360" cy="446" rx="130" ry="16" fill="#000" opacity="0.12"/>`,
    sink: (f, m) => `
      <ellipse cx="360" cy="440" rx="190" ry="20" fill="#000" opacity="0.13"/>
      <rect x="160" y="376" width="400" height="24" rx="6" fill="#3a3128"/>
      <rect x="200" y="270" width="320" height="110" rx="18" fill="url(#${f})"/>
      <rect x="222" y="286" width="180" height="78" rx="12" fill="#00000028"/>
      <rect x="420" y="286" width="80" height="78" rx="12" fill="#00000028"/>
      <path d="M460 262 v-54 q0 -24 -28 -24 h-30" stroke="url(#${m})" stroke-width="15" fill="none" stroke-linecap="round"/>`,
    drain: (f, m) => `
      <rect x="240" y="240" width="240" height="240" rx="18" fill="url(#${m})" transform="rotate(0 360 360)"/>
      <rect x="262" y="262" width="196" height="196" rx="10" fill="#5a616a"/>
      <g fill="#2e343b">${Array.from({ length: 5 }, (_, i) => `<rect x="278" y="${282 + i * 36}" width="164" height="14" rx="7"/>`).join("")}</g>`,
  };

  function sanitary(p, rnd) {
    const dark = /Black|Grey/.test(p.colour) && !/Chrome|Steel/.test(p.finishLabel || "");
    const gold = /Gold/.test(p.finishLabel || "");
    const bgA = dark ? "#35322c" : "#efe9df";
    const bgB = dark ? "#211f1c" : "#ddd3c2";
    const draw = SHAPES[p.shape] || SHAPES.basinround;
    return svgOpen() + `<defs>
      <radialGradient id="room" cx="50%" cy="34%" r="85%">
        <stop offset="0%" stop-color="${bgA}"/><stop offset="100%" stop-color="${bgB}"/>
      </radialGradient>
      ${ceramicGrad("cer", dark)}
      ${metalGrad("met", gold)}
    </defs>
    <rect width="${W}" height="${H}" fill="url(#room)"/>
    <rect width="${W}" height="200" y="${H - 130}" fill="#00000010"/>
    ${draw("cer", "met")}
    ${vignette(0.22)}</svg>`;
  }

  /* ---------------- public ---------------- */
  KM.textureFor = function (p) {
    if (cache.has(p.id)) return cache.get(p.id);
    const rnd = KM.mulberry32(p.seed);
    const pal = STONE_PALETTES[p.colour] || STONE_PALETTES.Grey;
    let svg;
    switch (p.category) {
      case "Marble": svg = marble(p.seed, pal, rnd); break;
      case "Granite": svg = granite(p.seed, pal, rnd); break;
      case "Quartzite & Onyx": svg = exotic(p.seed, pal, rnd); break;
      case "Tiles": svg = tile(p.seed, pal, rnd, p); break;
      case "Sanitary": svg = sanitary(p, rnd); break;
      default: svg = marble(p.seed, pal, rnd);
    }
    const u = uri(svg);
    cache.set(p.id, u);
    return u;
  };

  /* hero / section backgrounds — large ambient marble */
  KM.heroTexture = function (seed, colour = "Black") {
    const key = "hero-" + seed + colour;
    if (cache.has(key)) return cache.get(key);
    const rnd = KM.mulberry32(seed);
    const pal = STONE_PALETTES[colour];
    const u = uri(marble(seed, pal, rnd));
    cache.set(key, u);
    return u;
  };
})();
