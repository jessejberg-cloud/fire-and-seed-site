# Fire & Seed website: notes for Claude

Read **DECISIONS.md** first, then **SEO-NOTES.md**. The brand brief and business plan are Jesse's two Word docs
("Fire and Seed — Website Design Brief", "fire & seed — Business Plan"); their key rules are copied into DECISIONS.md.

- Own look, not Brainspotting Online's or Intrinsic Change's: calm, spare, warm greige, one silver accent. **Never gold.**
- Jesse writes the copy. Anything Claude drafted is marked as a draft in DECISIONS.md until Jesse approves it.
- No contractions in site copy. No promised outcomes. No hype, pressure, urgency, pop-ups.
- Never mention Jesse's Brainspotting consultant credential. Say "therapist and Brainspotting practitioner".
- The shop stays separate from his therapy practice: never market to therapy clients.
- Publishing: work on a branch with a pull request; Netlify builds a preview. **Nothing goes live without Jesse's "approved".**
  Jesse saves Netlify build credits: show local screenshots first, batch pushes.
- Token rules (Dec 4 2026, all of Jesse's sites): docs/TOKEN-RULES.md. Checks: `node tools/check-tokens.cjs`, `node tools/check-groups.cjs`, `node tools/check-taps.cjs` (serve on 5200 first).
- After any visual change: build, screenshot every page at 1440 and 390, check, then show Jesse.
- Add a dated row to DECISIONS.md for every change.
- A copy of this project lives on Jesse's PC: OneDrive\Office Space\08 Miscellaneous\Fire and Seed.
