/* ============================================================
   Kings Marbles & Granites Co. — Home page
   ============================================================ */

(() => {
  "use strict";

  /* ---------- hero + section ambient textures ---------- */
  const heroBg = document.getElementById("heroBg");
  if (heroBg) heroBg.style.backgroundImage = `url("${KM.heroTexture(7412, "Black")}")`;

  const craftImg = document.getElementById("craftImg");
  if (craftImg) craftImg.style.backgroundImage = `url("${KM.heroTexture(2318, "Beige")}")`;

  const visitBg = document.getElementById("visitBg");
  if (visitBg) visitBg.style.backgroundImage = `url("${KM.heroTexture(9021, "Grey")}")`;

  /* ---------- collections grid ---------- */
  const COLLECTIONS = [
    { cat: "Marble", blurb: "Indian & Italian classics", seed: 101, colour: "White" },
    { cat: "Granite", blurb: "South India's finest", seed: 205, colour: "Black" },
    { cat: "Quartzite & Onyx", blurb: "Statement exotics", seed: 309, colour: "Gold" },
    { cat: "Tiles", blurb: "Vitrified · wall · porcelain", seed: 412, colour: "Grey" },
    { cat: "Sanitary", blurb: "Designer bathware", seed: 515, colour: "White" },
  ];

  const colGrid = document.getElementById("collectionGrid");
  if (colGrid) {
    colGrid.innerHTML = COLLECTIONS.map((c, i) => {
      const count = KM.PRODUCTS.filter((p) => p.category === c.cat).length;
      return `<a class="collection-card reveal ${i % 3 === 1 ? "reveal-d1" : i % 3 === 2 ? "reveal-d2" : ""}"
        href="catalogue.html?cat=${encodeURIComponent(c.cat)}">
        <div class="img" data-seed="${c.seed}" data-colour="${c.colour}" data-cat="${c.cat}"></div>
        <div class="info">
          <h3>${c.cat}</h3>
          <div class="meta"><span>${count} products · ${c.blurb}</span><span class="arrow">→</span></div>
        </div>
      </a>`;
    }).join("");

    /* paint collection backgrounds lazily */
    const io = new IntersectionObserver((entries) => {
      for (const en of entries) {
        if (!en.isIntersecting) continue;
        const el = en.target;
        if (el.dataset.cat === "Sanitary") {
          const sample = KM.PRODUCTS.find((p) => p.category === "Sanitary" && p.shape === "bathtub");
          el.style.backgroundImage = `url("${KM.textureFor(sample)}")`;
        } else if (el.dataset.cat === "Tiles") {
          const sample = KM.PRODUCTS.find((p) => p.category === "Tiles" && /Star/.test(p.name));
          el.style.backgroundImage = `url("${KM.textureFor(sample || KM.PRODUCTS.find(p => p.category === "Tiles"))}")`;
        } else {
          el.style.backgroundImage = `url("${KM.heroTexture(+el.dataset.seed, el.dataset.colour)}")`;
        }
        io.unobserve(el);
      }
    }, { rootMargin: "400px 0px" });
    colGrid.querySelectorAll(".img").forEach((el) => io.observe(el));
    colGrid.querySelectorAll(".reveal").forEach((el) => KM.observeReveal(el));
  }

  /* ---------- featured products ---------- */
  const FEATURED_NAMES = [
    ["Statuario", "Polished"],
    ["Black Galaxy", "Polished"],
    ["Calacatta Oro", "Polished"],
    ["Tan Brown", "Leathered"],
    ["Taj Mahal Quartzite", "Book-Matched"],
    ["Rainforest Green", "Polished"],
    ["Kashmir White", "Polished"],
    ["Nero Marquina", "Honed"],
  ];
  const featGrid = document.getElementById("featuredGrid");
  if (featGrid) {
    const picks = FEATURED_NAMES
      .map(([n, f]) => KM.PRODUCTS.find((p) => p.name === n && p.finish === f))
      .filter(Boolean);
    featGrid.innerHTML = picks.map(KM.cardHTML).join("");
    KM.activateCards(featGrid);
  }
})();
