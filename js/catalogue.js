/* ============================================================
   Kings Marbles & Granites Co. — Catalogue
   In-memory filtering over ~500 products, batched infinite
   scroll (48 cards per batch), debounced search. No lag.
   ============================================================ */

(() => {
  "use strict";

  const BATCH = 48;

  const grid = document.getElementById("grid");
  const emptyState = document.getElementById("emptyState");
  const resultCount = document.getElementById("resultCount");
  const clearBtn = document.getElementById("clearFilters");
  const sentinel = document.getElementById("sentinel");
  const loadingRow = document.getElementById("loadingRow");
  const searchInput = document.getElementById("searchInput");
  const finishSelect = document.getElementById("finishSelect");
  const sortSelect = document.getElementById("sortSelect");

  document.getElementById("pageHeroBg").style.backgroundImage =
    `url("${KM.heroTexture(4471, "Grey")}")`;

  /* ---------- state ---------- */
  const state = {
    cat: "",
    colour: "",
    finish: "",
    q: "",
    sort: "featured",
  };

  /* read ?cat= from URL (footer / collection links) */
  const params = new URLSearchParams(location.search);
  if (params.get("cat") && KM.CATEGORIES.includes(params.get("cat"))) {
    state.cat = params.get("cat");
  }
  if (params.get("q")) { state.q = params.get("q"); searchInput.value = state.q; }

  /* ---------- category chips ---------- */
  const catChips = document.getElementById("catChips");
  const cats = ["", ...KM.CATEGORIES];
  catChips.innerHTML = cats.map((c) => {
    const n = c ? KM.PRODUCTS.filter((p) => p.category === c).length : KM.PRODUCTS.length;
    return `<button class="chip" data-cat="${c}">${c || "All"} · ${n}</button>`;
  }).join("");
  catChips.addEventListener("click", (e) => {
    const chip = e.target.closest(".chip");
    if (!chip) return;
    state.cat = chip.dataset.cat;
    syncChips();
    apply();
  });
  function syncChips() {
    catChips.querySelectorAll(".chip").forEach((ch) =>
      ch.classList.toggle("active", ch.dataset.cat === state.cat));
  }

  /* ---------- colour swatches ---------- */
  const SWATCH_HEX = {
    White: "#f3efe6", Beige: "#ddc9a4", Grey: "#a7a49e", Black: "#1c1c1f",
    Brown: "#6d4c37", Green: "#4c6a54", Red: "#84392f", Pink: "#d3a89f",
    Blue: "#4a617c", Gold: "#c9a35e",
    Multicolour: "conic-gradient(#84392f,#c9a35e,#4c6a54,#4a617c,#84392f)",
  };
  const swatches = document.getElementById("swatches");
  swatches.innerHTML = KM.COLOURS.map((c) => {
    const bg = SWATCH_HEX[c];
    const style = bg.startsWith("conic") ? `background:${bg}` : `background:${bg}`;
    return `<button class="swatch" data-colour="${c}" title="${c}" aria-label="${c}" style="${style}"></button>`;
  }).join("");
  swatches.addEventListener("click", (e) => {
    const sw = e.target.closest(".swatch");
    if (!sw) return;
    state.colour = state.colour === sw.dataset.colour ? "" : sw.dataset.colour;
    syncSwatches();
    apply();
  });
  function syncSwatches() {
    swatches.querySelectorAll(".swatch").forEach((sw) =>
      sw.classList.toggle("active", sw.dataset.colour === state.colour));
  }

  /* ---------- finish select ---------- */
  const finishes = [...new Set(KM.PRODUCTS.map((p) => p.finish).filter(Boolean))].sort();
  finishSelect.innerHTML = `<option value="">All Finishes</option>` +
    finishes.map((f) => `<option value="${f}">${f}</option>`).join("");
  finishSelect.addEventListener("change", () => { state.finish = finishSelect.value; apply(); });

  /* ---------- sort ---------- */
  sortSelect.addEventListener("change", () => { state.sort = sortSelect.value; apply(); });

  /* ---------- search (debounced) ---------- */
  let searchTimer;
  searchInput.addEventListener("input", () => {
    clearTimeout(searchTimer);
    searchTimer = setTimeout(() => {
      state.q = searchInput.value.trim().toLowerCase();
      apply();
    }, 180);
  });

  /* ---------- clear ---------- */
  clearBtn.addEventListener("click", () => {
    state.cat = ""; state.colour = ""; state.finish = ""; state.q = "";
    searchInput.value = ""; finishSelect.value = "";
    syncChips(); syncSwatches();
    apply();
  });

  /* ---------- filtering + sorting ---------- */
  let filtered = [];
  let rendered = 0;

  function apply() {
    const q = state.q;
    filtered = KM.PRODUCTS.filter((p) => {
      if (state.cat && p.category !== state.cat) return false;
      if (state.colour && p.colour !== state.colour) return false;
      if (state.finish && p.finish !== state.finish) return false;
      if (q) {
        const hay = (p.name + " " + p.category + " " + (p.type || "") + " " +
          (p.finish || "") + " " + p.origin + " " + p.colour).toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });

    switch (state.sort) {
      case "name": filtered.sort((a, b) => a.name.localeCompare(b.name)); break;
      case "priceAsc": filtered.sort((a, b) => a.price - b.price); break;
      case "priceDesc": filtered.sort((a, b) => b.price - a.price); break;
      default: /* featured: bestsellers & new first, stable-ish by seed */
        filtered.sort((a, b) => (b.popular - a.popular) || (b.new - a.new) || (a.seed % 101) - (b.seed % 101));
    }

    const anyFilter = state.cat || state.colour || state.finish || state.q;
    clearBtn.hidden = !anyFilter;
    resultCount.innerHTML = `Showing <b>${filtered.length}</b> of ${KM.PRODUCTS.length} products` +
      (state.cat ? ` in <b>${state.cat}</b>` : "");
    emptyState.hidden = filtered.length > 0;

    grid.innerHTML = "";
    rendered = 0;
    renderBatch();
    /* jump back to top of results on filter change */
    if (window.scrollY > 420) window.scrollTo({ top: 380, behavior: "smooth" });
  }

  function renderBatch() {
    if (rendered >= filtered.length) { loadingRow.hidden = true; return; }
    const slice = filtered.slice(rendered, rendered + BATCH);
    const frag = document.createElement("template");
    frag.innerHTML = slice.map(KM.cardHTML).join("");
    grid.appendChild(frag.content);
    rendered += slice.length;
    KM.activateCards(grid);
    loadingRow.hidden = rendered >= filtered.length;
  }

  /* ---------- infinite scroll ---------- */
  const moreIO = new IntersectionObserver((entries) => {
    if (entries[0].isIntersecting) renderBatch();
  }, { rootMargin: "900px 0px" });
  moreIO.observe(sentinel);

  /* ---------- init ---------- */
  syncChips();
  syncSwatches();
  apply();
})();
