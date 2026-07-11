/* ============================================================
   Kings Marbles & Granites Co. — Shared UI
   Header behaviour, scroll reveals, lazy texture loading,
   product cards & detail modal. rAF-throttled, IO-driven.
   ============================================================ */

(() => {
  "use strict";
  const KM = window.KM = window.KM || {};

  /* ---------- header: solid after scroll, hide on fast scroll-down ---------- */
  const header = document.querySelector(".site-header");
  let lastY = 0, ticking = false;
  function onScroll() {
    const y = window.scrollY;
    header.classList.toggle("solid", y > 40);
    if (y > 480 && y - lastY > 12) header.classList.add("hidden");
    else if (y < lastY - 4 || y < 480) header.classList.remove("hidden");
    lastY = y;
    ticking = false;
  }
  window.addEventListener("scroll", () => {
    if (!ticking) { ticking = true; requestAnimationFrame(onScroll); }
  }, { passive: true });
  onScroll();

  /* ---------- mobile nav ---------- */
  const toggle = document.querySelector(".nav-toggle");
  const links = document.querySelector(".nav-links");
  if (toggle && links) {
    toggle.addEventListener("click", () => {
      const open = links.classList.toggle("open");
      toggle.classList.toggle("open", open);
      document.body.style.overflow = open ? "hidden" : "";
    });
    links.addEventListener("click", (e) => {
      if (e.target.closest("a")) {
        links.classList.remove("open");
        toggle.classList.remove("open");
        document.body.style.overflow = "";
      }
    });
  }

  /* ---------- scroll reveals ---------- */
  const revealIO = new IntersectionObserver((entries) => {
    for (const en of entries) {
      if (en.isIntersecting) { en.target.classList.add("in"); revealIO.unobserve(en.target); }
    }
  }, { rootMargin: "0px 0px -8% 0px", threshold: 0.05 });
  document.querySelectorAll(".reveal").forEach((el) => revealIO.observe(el));
  KM.observeReveal = (el) => revealIO.observe(el);

  /* ---------- lazy texture loading for product cards ---------- */
  const texIO = new IntersectionObserver((entries) => {
    for (const en of entries) {
      if (!en.isIntersecting) continue;
      const img = en.target;
      const p = KM.byId(img.dataset.pid);
      if (p) {
        img.src = KM.textureFor(p);
        img.addEventListener("load", () => img.classList.add("loaded"), { once: true });
      }
      texIO.unobserve(img);
    }
  }, { rootMargin: "600px 0px" });

  KM.byId = (id) => KM.PRODUCTS.find((p) => p.id === id);

  /* ---------- product card ---------- */
  KM.cardHTML = function (p) {
    const sub = p.category === "Sanitary"
      ? `${p.type} · ${p.finishLabel}`
      : p.category === "Tiles"
        ? `${p.type} · ${p.size}`
        : `${p.finish} · ${p.origin}`;
    const tag = p.new ? "New Arrival" : p.imported ? "Imported" : p.popular ? "Bestseller" : "";
    return `<article class="p-card" data-pid="${p.id}" tabindex="0" role="button" aria-label="${p.name}">
      <div class="ph">
        ${tag ? `<span class="tag">${tag}</span>` : ""}
        <img data-pid="${p.id}" alt="${p.name} — ${p.category}" decoding="async">
      </div>
      <div class="body">
        <div class="cat">${p.category}</div>
        <h3>${p.name}</h3>
        <div class="sub">${sub}</div>
        <div class="foot">
          <span class="price">${KM.formatPrice(p)}</span>
          <span class="view">View →</span>
        </div>
      </div>
    </article>`;
  };

  KM.activateCards = function (container) {
    container.querySelectorAll("img[data-pid]:not([src])").forEach((img) => texIO.observe(img));
  };

  /* ---------- modal ---------- */
  const modalRoot = document.createElement("div");
  modalRoot.className = "modal-root";
  modalRoot.innerHTML = `
    <div class="modal-backdrop"></div>
    <div class="modal-card" role="dialog" aria-modal="true">
      <button class="modal-close" aria-label="Close">
        <svg width="16" height="16" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.6">
          <path d="M2 2l12 12M14 2L2 14"/></svg>
      </button>
      <div class="modal-media"><img alt=""><span class="tag"></span></div>
      <div class="modal-info"></div>
    </div>`;
  document.body.appendChild(modalRoot);

  const mMedia = modalRoot.querySelector(".modal-media img");
  const mTag = modalRoot.querySelector(".modal-media .tag");
  const mInfo = modalRoot.querySelector(".modal-info");

  function specRows(p) {
    const rows = [];
    rows.push(["Category", p.category]);
    if (p.type) rows.push(["Type", p.type]);
    rows.push(["Colour family", p.colour]);
    if (p.finish) rows.push(["Finish", p.finish]);
    if (p.finishLabel) rows.push(["Finish", p.finishLabel]);
    rows.push(["Origin", p.origin]);
    if (p.thickness) rows.push(["Thickness", p.thickness]);
    if (p.size && p.size !== "—") rows.push(["Format", p.size]);
    rows.push(["Availability", "In stock · Kulai showroom"]);
    return rows.map(([k, v]) => `<tr><td>${k}</td><td>${v}</td></tr>`).join("");
  }

  KM.openModal = function (p) {
    mMedia.src = KM.textureFor(p);
    mMedia.alt = p.name;
    mTag.textContent = p.imported ? "Imported" : "Indian Origin";
    const waMsg = encodeURIComponent(
      `Hello Kings Marbles & Granites! I'm interested in "${p.name}" (${p.category}${p.finish ? ", " + p.finish : ""}) listed at ${KM.formatPrice(p)}. Please share availability and details.`
    );
    mInfo.innerHTML = `
      <div class="cat">${p.category}${p.new ? " · New Arrival" : p.popular ? " · Bestseller" : ""}</div>
      <h2>${p.name}</h2>
      <div class="origin">${p.origin}</div>
      <table class="spec-table"><tbody>${specRows(p)}</tbody></table>
      <div class="modal-price">${KM.formatPrice(p)} <small>&nbsp;· indicative, before offers</small></div>
      <div class="modal-note">Final pricing depends on lot, quantity and finish. Visit the showroom or send us the quantity for an exact quote — bulk &amp; project rates available.</div>
      <div class="modal-actions">
        <a class="btn btn-wa" target="_blank" rel="noopener"
           href="https://wa.me/${KM.CONTACT.phoneIntl}?text=${waMsg}">
          Enquire on WhatsApp</a>
        <a class="btn btn-dark" href="tel:+${KM.CONTACT.phoneIntl}">Call ${KM.CONTACT.phone}</a>
      </div>`;
    modalRoot.classList.add("open");
    document.body.style.overflow = "hidden";
  };

  function closeModal() {
    modalRoot.classList.remove("open");
    document.body.style.overflow = "";
  }
  modalRoot.querySelector(".modal-backdrop").addEventListener("click", closeModal);
  modalRoot.querySelector(".modal-close").addEventListener("click", closeModal);
  document.addEventListener("keydown", (e) => { if (e.key === "Escape") closeModal(); });

  /* delegate card clicks (works for any grid on the page) */
  document.addEventListener("click", (e) => {
    const card = e.target.closest(".p-card");
    if (card) {
      const p = KM.byId(card.dataset.pid);
      if (p) KM.openModal(p);
    }
  });
  document.addEventListener("keydown", (e) => {
    if (e.key === "Enter") {
      const card = e.target.closest && e.target.closest(".p-card");
      if (card) { const p = KM.byId(card.dataset.pid); if (p) KM.openModal(p); }
    }
  });

  /* ---------- footer year ---------- */
  const yr = document.getElementById("year");
  if (yr) yr.textContent = new Date().getFullYear();
})();
