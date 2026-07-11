# Kings Marbles & Granites Co. — Website

Premium, Antolini-inspired website for Kings Marbles & Granites Co., Kulai, Mangalore.
Pure HTML/CSS/JS — **no frameworks, no build step, no dependencies**. Open it anywhere.

## Run locally

Any static server works. With Node installed:

```
node .claude/serve.js
```

then open <http://localhost:8341>. (Or use VS Code Live Server, `npx serve`, python http.server, etc.)

## Deploy

Upload the folder (minus `.claude/`) to any static host — Netlify, Vercel, GitHub Pages,
Hostinger, or plain cPanel. Nothing to build.

## Structure

| File | Purpose |
| --- | --- |
| `index.html` | Home — hero, collections, featured products, reviews, visit/contact |
| `catalogue.html` | Full catalogue — 517 products, filters, search, sort, infinite scroll |
| `css/style.css` | Complete design system (ivory/charcoal/antique-gold) |
| `js/products.js` | Product data — generated from real stone names (edit lists here) |
| `js/texture.js` | Procedural SVG stone textures (unique per product, zero image files) |
| `js/shared.js` | Header, reveals, lazy loading, product modal, WhatsApp enquiry |
| `js/main.js` | Home page wiring |
| `js/catalogue.js` | Catalogue filtering/search/sort/batching |

## How the catalogue stays smooth

- Products render in batches of 48 via IntersectionObserver infinite scroll.
- Textures are vector SVGs generated on demand and cached — no network requests.
- `content-visibility: auto` skips offscreen layout; animations use transform/opacity only.

## Swapping in real product photos

When real photography is ready, in `js/shared.js` / card rendering replace
`KM.textureFor(p)` with the photo URL (e.g. `img/products/${p.id}.jpg`). Everything
else (filters, modal, WhatsApp enquiries) keeps working unchanged.

## Editing products

All products live in `js/products.js` as simple arrays:
`["Stone Name", "ColourFamily", "Origin", basePrice]` — add/remove lines and the
counts, filters and catalogue update automatically. Sanitary items:
`["Model", "Type", shapeKey, "Colour", price]`.

## Contact details

Phone / WhatsApp (098806 48940), address and hours are defined once in
`js/products.js` (`KM.CONTACT`) plus the footer/visit sections of both HTML pages.
