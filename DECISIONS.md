# Fire & Seed website: decisions and log

## Facts
| Item | Value | Status |
| --- | --- | --- |
| Domain | fireandseed.com (GoDaddy) | Confirmed by Jesse 2026-11-02 |
| Second domain | brainspottingpointers.com (on Jesse's old flier) redirects to /brainspotting-pointers/ | To confirm spelling; DNS only with Jesse's OK |
| Not ours | brainspotting-pointers.com (with a hyphen) belongs to another seller | Do not link or redirect |
| Order email | jesse@intrinsicchange.com | Confirmed by Jesse 2026-11-02 |
| Product | Hand-turned wooden Brainspotting pointer kit (was "Heartwood", earlier "Stillpoint") | |
| Prices | Domestic kit $160 (walnut, white walnut, oak or ash); exotic kit $180 (olive). Shipping and tax included | From the Heartwood handoff, Nov 2026 |
| Payment | Venmo or PayPal, by email arrangement. Custom: half deposit, balance before shipping; ships the day after | |
| Size | Telescoping; pocket-sized, smaller than a typical pointer when closed | Jesse, 2026-11-02 |
| Kit | Pointer, labeled leather bag, 3 magnetized recycled glass tips, tip pouch, microfiber cloth, beeswax tin, care card | Old flier and Stillpoint text |
| Tips | 3 large glass; up to 5 small beads; or stones with 5 magnets, glue, instructions; other colors on request; glued by Jesse or self-assembled | |
| Photos | Cropped from Jesse's Heartwood flier (08 Miscellaneous\Pointer Sales). Replace with full-size photos when Jesse has them | Temporary |

## Rules (from Jesse's brief and plan)
- Calm, simple, lots of whitespace. A hub first; selling is a minor add-on. ADHD-friendly: scannable, low clutter.
- Palette: warm greige base; sage or clay sparingly; silver (gintsugi seam) as the one accent. Never gold.
- Mark: block-print sequoia cone in a flame with slab "FIRE & SEED". Replace the drawn SVG with the scanned block print when it exists.
- Voice: first person, warm, spare, plain. Jesse writes the copy. No contractions. No promised outcomes.
- Pages in the brief: Home, Story, Things, Connect. Version 1 uses Home, Brainspotting pointers, Connect. Story waits for Jesse's words.
- No selling to therapy clients; no reviews solicited.

## Log
| Date | Change |
| --- | --- |
| 2026-11-02 | First version built locally: home, /brainspotting-pointers/ (FAQ, Product + Organization + FAQPage + Breadcrumb schema), /connect/, 404, sitemap, robots.txt, llms.txt, redirects. Copy drafted by Claude from Jesse's flier, care card and Stillpoint text; waiting for Jesse's review. Not pushed anywhere. |
| 2026-11-02 | Domain fireandseed.com and order email jesse@intrinsicchange.com confirmed. Added "telescoping" and "pocket-sized" to the pointer page, FAQ, schema and llms.txt. |
| 2026-11-02 | Netlify project fire-and-seed-site linked to this repo by Jesse (main publishes; pull requests get deploy previews behind Netlify team login). No custom domain yet. |
| 2026-12-03 | Added /wide-margin/privacy/: the Wide Margin app's privacy policy (Google Play needs a public link). Words are in `content/wide-margin-privacy.md`, from Jesse's own draft (APPS project, Dec 3), checked against the app's code and Play's rules; the same text is in the apps repo at `plans/privacy-page.md`. Jesse's brief asked for it to be published without a further check-in. Footer gains a "Wide Margin privacy" link on every page (Washington's health-data law asks for a home-page link). Not in the top menu. |
| 2026-12-04 | Token trial (Jesse, Dec 4: try the tokens on Fire & Seed first): styles.css now types colours, text sizes, weights and spacing only as tokens with the same role names as the Intrinsic Change / Divergent Therapy kit (FS values kept); grouping rule tokens (--space-title, --space-item); 48px tap size for menu links, button and question rows; tools/check-tokens.cjs (colours, sizes, weights, spacing) and tools/check-groups.cjs added. Look nearly unchanged. Preview only; waits for Jesse's "approved". Screenshots: project files design/fs-tokens-trial/. |
| 2026-12-04 | Token audit fixes on Fire & Seed (Jesse approved, Dec 4): rules page docs/TOKEN-RULES.md (same file as IC and DT), linked from CLAUDE.md; tap tokens --tap-min / --tap-link; footer links at least 24px tall; phone layout step 700px -> 640px (rule 6); check-tokens now scans every stylesheet in site-src/ (ready for shelves.css); new tools/check-taps.cjs (0 too small). Screenshots before/after: only the phone footer moved. |
