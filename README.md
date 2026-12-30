# Khatwa Code website

Live: **https://khatwacode.net/**

Static HTML, CSS and JavaScript. English at the root, Arabic under `ar/`.

- `index.html`: home (services, work, steps, FAQ, contact)
- `pricing.html`: prices in RWF and the estimator
- `about.html`: Khattab Afifi, experience and CV
- `restaurant-pos/`: the restaurant POS
- `feluka/`: the 3D Nile sailing game, one page and its 3D library. Its guide is `ar/feluka.html`
- `qa3da/`: the party game, one self-contained page. Its guide is `ar/qa3da.html`
- `ar/privacy.html`: privacy policy for the site, both games and their Android apps
- `assets/site.css`, `assets/site.js`: shared by every page. Raise `?v=` in the pages when they change.

Run locally: `python3 -m http.server 8000`

The previous design is kept in the `old-site-2026-12` branch.
