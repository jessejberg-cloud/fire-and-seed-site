# Fire & Seed website

The website for Fire & Seed, where Jesse Jonesberg shares the things he makes by hand.
Shelves (Dec 2026): **Apps** (the Wide Margin app, the first product), **Handmade** (hand-turned Brainspotting
pointers) and **Prints** (later). Shelf names are placeholders.

- Wide Margin sells on Google Play. Pointer orders are by email (no checkout on the site).
- Hosted on Netlify (project `fire-and-seed-site`, https://app.netlify.com/projects/fire-and-seed-site). Built by `node tools/build-site.cjs` into `dist/` (no dependencies).
- Preview: `node tools/build-site.cjs && node tools/serve.cjs 5200`, then open http://localhost:5200
- Screenshots (needs Playwright): `node tools/screenshots.cjs` with the preview running.
- Share image and square logo: `node tools/build-images.cjs` after the mark changes.

```
tools/build-site.cjs    every page, the FAQ, schema, sitemap, robots.txt, llms.txt, _redirects
tools/mark.cjs          the flame-and-cone mark and slab words, drawn as SVG (same mark as the beanie patch)
site-src/shelves.css    the shelves, the home preview and the Wide Margin page (tokens only)
site-src/shelves.js     the shelves' slow fade and settle (nothing with reduced motion)
site-src/styles.css     the look: warm greige, silver seam lines, Fraunces + Atkinson Hyperlegible, Alfa Slab One for the mark only
site-src/assets/        photos, fonts (self-hosted), share image
content/               the app privacy policies (built into /wide-margin/privacy/ and /visual-timer/privacy/)
DECISIONS.md            facts, rules and the running log
SEO-NOTES.md            who buys pointers, what they search for, and how the site answers it
```

Facts that change (email, domain, prices, ready-to-ship pointers) live at the top of `tools/build-site.cjs`.
