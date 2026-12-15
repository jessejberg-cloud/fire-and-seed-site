# Token rules (all of Jesse's sites)

*Approved by Jesse, Dec 4 2026; rule 9 (folds) added Dec 15 2026, waiting for his "approved". The same file is in Intrinsic Change, Divergent Therapy and Fire & Seed. Change it
in all three at once.* Read it before any visual change. The values live in the stylesheets as tokens; this page says
how to use them. Each rule has a check that fails the build check when a page breaks it.

## 1. Use a token, never a typed value
Colours, text sizes, font weights and spacing come from the token names (`--c-*` or the site's colour names,
`--text-*`, `--weight-*`, `--space-*`). IC and DT share `site-src/kit/standard.css`; Fire & Seed has its own `:root`
block with the same role names and its own values.
Check: `node tools/check-tokens.cjs`.

## 2. Grouping: items sit closer to each other than to their title
Items grouped under a title (a list, folds, link rows, facts, footer columns) sit closer to each other than the
title sits to them. Use `--space-title` under the title and `--space-item` between items. Over rows of cards use
`--space-title-block` and `--space-item-block`. Running prose (plain paragraphs) is exempt.
Check: `node tools/check-groups.cjs` (preview server running first).

## 3. Long items need a marker
`--space-item` (4px) is right for one-line items. Items that run to several lines (references, long fact lines)
also need a marker so each one shows where it starts: a hanging indent (Works Cited), a bullet, or a bold first word.

## 4. The group dash
When groups of one line each stack under their own small titles, every gap looks the same and the groups blur. Put a
short hand-drawn dash between the groups, about the size of a bold dash, in the site's rule ink. Working example:
the footers' memberships and affiliations (`.footer-member p + p::before`). Use it wherever this pattern appears.

## 5. Tap sizes
- Buttons, menu controls and form fields: at least `--tap-min` (44px), aiming for `--tap` (48px). Fold rows: at
  least `--tap` (48px) (rule 9).
  Main buttons are 52px; the small button is the same height, only narrower.
- Text links grouped in a list (a list item, a footer line, a link list, a phone number on its own line): at least
  `--tap-link` (24px). Jesse approved closer grouped links (Dec 4), so this is the floor, not 48.
- A link inside a sentence, a checkbox or a radio button (its label is the target) is exempt.
Check: `node tools/check-taps.cjs` (phone width, every page).

## 6. Screen-size steps
Page layouts change at two widths: 960px (columns stack) and 640px (phone). A header may add its own steps to keep
the menu on one row (IC uses 1100, 1230 and 1500). Avoid any other one-off width.

## 7. Questions in two columns
On wide screens a list of questions splits into two independent columns, read down the left column first, then the
right. Opening one answer never moves the other column.

## 8. Text sizes per site
IC and DT use five sizes: three headings, body and small. Fire & Seed adds an intro line (`--text-lede`) and a small
caps label (`--text-label`). A site's list of sizes is fixed in its tokens. A new size needs Jesse's OK.

## 9. Folds (one rule for every fold; Jesse, Dec 14 2026)
Every drop-down, accordion and "more" on every site is a fold, and every fold works the same way.
- **Closed:** the painted plus sits at the LEFT, touching its label. Every label that opens is in the fold colour
  (`--c-fold`). No underline on a fold label.
- **Three kinds of row**, one class each:
  - *Title row* (a section `.fold--section`, a category under it `.fold--cat`, a question in a flat list `.fold`):
    open, the plus shrinks away and the label slides left into its place. Only the top level (a section, a question)
    takes the first-letter accent; a category never does.
  - *Name row* (`.fold--name`: the lowest level of a nested list, or a small utility fold such as "More crisis lines",
    "Details", "Filter"): open, the plus becomes a small burnt orange dash (`--c-fold-open`) in the same spot; the label
    does not move. Its details sit under it in the small text, quieter ink.
  - *Question*: a title row, plus one small orange dash before the first line of its answer.
- **Hierarchy only from size and indent.** A lower level is never larger, bolder or stronger than the level above. The
  mark steps down with the level: `--fold-mark-1` section, `--fold-mark-2` category, `--fold-mark-q` question,
  `--fold-mark-3` name. Children step in by their parent's mark and gap.
- **Focus:** while something in a list is open, the open row with nothing open inside it is darkest (`--c-fold-focus`)
  and half-bold; an open question grows to the H2 size. Top-level sections never fade. The focus's direct children
  stay as they are. Every other row in that list fades to a gray of the fold colour (`--c-fold-fade`, `--c-fold-fade-band` on a band),
  never below 4.5:1 (3:1 only for text 24px or larger). Fading is never the only signal: the plus, the dash and the
  slide carry the meaning.
- **Never an X on a fold, and never a red X anywhere.** No dab, disc, badge or second colour behind a mark.
- The whole row is the tap target, at least `--tap` (48px), open or closed. Tapping an open title closes it; so does Esc.
Check: `node tools/check-folds.cjs` (preview server running first; 1440 and 390 wide, every page).
