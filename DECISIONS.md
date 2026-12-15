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
- Pages in the brief (Dec 4 2026): Home, Story, Shelves, Connect, plus a page per item. Built: Home, Shelves, Connect, item pages /wide-margin/ and /brainspotting-pointers/, /terms/. Story waits for Jesse's words. The brief's single Things page and Payhip checkout are replaced by the shelves page (Dec 2026 update); pointers still sell by email.
- Shelves (brief, Dec 4 2026): one scrolling page, one band per shelf, modelled on the Wide Margin notebook shelf, block-print style; slow fade, slow settle, reduced motion honored; each shelf its own hue; names are placeholders (Apps, Handmade, Prints). Order: Apps first (business plan, Dec 2026 update: software moved to the first shelf).
- Wide Margin: first product. $4.99 one time on Google Play, Android only. Wide Margin sync and AI are off in the Play build and the app makes no account, so no account deletion page is needed (checked in the apps repo, `plans/privacy-decisions.md`, `src/lib/release.ts`, Dec 4 2026). If sync is ever turned on, update the privacy page; the live-sync kind would also need a deletion page.
- No selling to therapy clients; no reviews solicited.

## Log
| Date | Change |
| --- | --- |
| 2026-11-02 | First version built locally: home, /brainspotting-pointers/ (FAQ, Product + Organization + FAQPage + Breadcrumb schema), /connect/, 404, sitemap, robots.txt, llms.txt, redirects. Copy drafted by Claude from Jesse's flier, care card and Stillpoint text; waiting for Jesse's review. Not pushed anywhere. |
| 2026-11-02 | Domain fireandseed.com and order email jesse@intrinsicchange.com confirmed. Added "telescoping" and "pocket-sized" to the pointer page, FAQ, schema and llms.txt. |
| 2026-11-02 | Netlify project fire-and-seed-site linked to this repo by Jesse (main publishes; pull requests get deploy previews behind Netlify team login). No custom domain yet. |
| 2026-12-03 | Added /wide-margin/privacy/: the Wide Margin app's privacy policy (Google Play needs a public link). Words are in `content/wide-margin-privacy.md`, from Jesse's own draft (APPS project, Dec 3), checked against the app's code and Play's rules; the same text is in the apps repo at `plans/privacy-page.md`. Jesse's brief asked for it to be published without a further check-in. Footer gains a "Wide Margin privacy" link on every page (Washington's health-data law asks for a home-page link). Not in the top menu. |
| 2026-12-04 | Token trial (Jesse, Dec 4: try the tokens on Fire & Seed first): styles.css now types colours, text sizes, weights and spacing only as tokens with the same role names as the Intrinsic Change / Divergent Therapy kit (FS values kept); grouping rule tokens (--space-title, --space-item); 48px tap size for menu links, button and question rows; tools/check-tokens.cjs (colours, sizes, weights, spacing) and tools/check-groups.cjs added. Look nearly unchanged. Preview only; waits for Jesse's "approved". Screenshots: project files design/fs-tokens-trial/. |
| 2026-12-04 | Shelves and Wide Margin pages (Jesse's brief, Dec 4): /shelves/ (three bands, block-print spines and planks drawn with the mark's ink filter, slow fade and settle in site-src/shelves.js, off for reduced motion), /wide-margin/ (product page with help and FAQ in one), /terms/ (placeholders), home "The shelves" preview replaces "Made here now", top menu Shelves + Connect, footer gains Shelves, Wide Margin, Shop terms; redirects /things and /wide-margin/help; llms.txt. New CSS in site-src/shelves.css (tokens only). DRAFTS waiting for Jesse: every [bracketed] line is his to write; Claude drafted the Wide Margin FAQ answers, the price line, the not-a-clinical-tool line and the shelf hues and inks. Play badge is a placeholder until the official badge and Play link exist. Preview only; waits for Jesse's "approved". |
| 2026-12-04 | Jesse: "Other things go on shelves besides books." Spines replaced: each thing is drawn as itself in block-print ink (Wide Margin a phone on a ledge with a ruled page and red margin line; the pointer standing in a wooden block with a glass tip), with a shelf tag (name, price) under the plank. Drafts waiting for his look. |
| 2026-12-04 | Jesse: "Why are the margins on the side so big?" Shelves widened from the reading width (760px) to the page width (1040px, same as the header); items centered on the plank. |
| 2026-12-04 | Token audit fixes on Fire & Seed (Jesse approved, Dec 4): rules page docs/TOKEN-RULES.md (same file as IC and DT), linked from CLAUDE.md; tap tokens --tap-min / --tap-link; footer links at least 24px tall; phone layout step 700px -> 640px (rule 6); check-tokens now scans every stylesheet in site-src/ (ready for shelves.css); new tools/check-taps.cjs (0 too small). Screenshots before/after: only the phone footer moved. |
| 2026-12-04 | Jesse's build list from "Wide Margin — Data and Liability Check" (Dec 4): /terms/ Handmade items and Wide Margin app sections drafted from his decisions (no returns for change of mind, fix or replace on a problem, buyers email; $4.99 once for version 1, updates as time allows and not promised, feedback welcome, no tech support, Google refunds first 48 hours then his policy). Wide Margin FAQ gains "What does the price include?", "How do I get help?", "Where are the version notes?". His exact line "Wide Margin is a planner. It is not therapy, treatment or medical advice." in the terms, the FAQ and the page's closing note. DRAFTS waiting for Jesse; [bracketed] lines are his to write (shipping area and time, refund policy after 48 hours). Shelf names stay placeholders. Screenshots: project files design/fs-terms-faq-2026-12-04/. Preview only; waits for Jesse's "approved". |
| 2026-12-06 | Wide Margin privacy page, "Move to a new phone" row: Android 12 and newer carries photos, files and recordings; on older phones, use Export all first. Date set to December 6. Jesse: "yes to updating lines" (APPS project, Dec 6). Same words as the apps repo `plans/privacy-page.md`. |
| 2026-12-15 | Token rules: rule 9 "Folds" added (same file on IC and DT; Jesse accepted the fold design Dec 14, waiting for his "approved"). Not built here yet: the two FAQ lists (Brainspotting pointers, Wide Margin) still use plain details; moving them onto the rule, in Fire & Seed colours (silver, never gold), is a later batch for Jesse to OK. |
