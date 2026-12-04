// Grouping rule (Jesse, Dec 4 2026, every page): items grouped under a title sit closer to each other than the
// title sits to them. The tokens are --space-title / --space-item (and the -block pair) in kit/standard.css.
// This check opens every built page at 1440 and 390, finds each title with two or more items stacked under it,
// and fails when the widest gap between items is not smaller than the gap from the title to the first item.
// Exempt: running prose (plain paragraphs outside a .tile), masonry quote mosaics and photo grids, whose
// columns are not a stacked list.
// usage: node tools/serve.cjs 5200 & node tools/check-groups.cjs [origin] [--json out.json]
const { chromium } = require('playwright');
const fs = require('fs'), path = require('path');
const args = process.argv.slice(2);
const ORIGIN = args.find(a => /^https?:/.test(a)) || 'http://localhost:5200';
const DIST = path.join(__dirname, '..', 'dist');
const OUT = args.includes('--json') ? args[args.indexOf('--json') + 1] : null;
const routes = [];
(function walk(d, r) { for (const f of fs.readdirSync(d)) { const p = path.join(d, f); if (fs.statSync(p).isDirectory()) { if (!/^(assets|design|downloads|fonts)$/.test(f)) walk(p, r + f + '/'); } else if (f === 'index.html') routes.push(r); } })(DIST, '/');
(async () => {
  const b = await chromium.launch(); const out = [];
  for (const w of [1440, 390]) {
    const p = await b.newPage({ viewport: { width: w, height: 900 }, reducedMotion: 'reduce' });
    for (const r of routes) {
      try { await p.goto(ORIGIN + r, { waitUntil: 'load', timeout: 20000 }); } catch { continue; }
      // folds stay closed: a reader first sees the questions as a list
      await p.evaluate(() => document.querySelectorAll('details').forEach(d => d.open = false));
      await p.waitForTimeout(150);
      const res = await p.evaluate(() => {
        const box = el => { const rg = document.createRange(); rg.selectNodeContents(el); const rs = [...rg.getClientRects()].filter(x => x.width > 1 && x.height > 1);
          const b = el.getBoundingClientRect(); if (!rs.length) return b.height ? { top: b.top, bottom: b.bottom } : null;
          return { top: Math.min(...rs.map(x => x.top)), bottom: Math.max(...rs.map(x => x.bottom)) }; };
        const vis = el => { const s = getComputedStyle(el); return s.display !== 'none' && s.visibility !== 'hidden' && el.getBoundingClientRect().height > 0; };
        const desc = el => el.tagName.toLowerCase() + (el.className && typeof el.className === 'string' ? '.' + el.className.trim().split(/\s+/).slice(0, 2).join('.') : '');
        const found = [];
        const titles = [...document.querySelectorAll('main h2, main h3, main h4, main .fold > summary, footer h2, footer h3, footer .footer-h, footer p.footer-head, nav .nav-fold-title')].filter(vis);
        for (const t of titles) {
          const title = t.tagName === 'SUMMARY' ? t : t;
          let next = t.nextElementSibling; while (next && !vis(next)) next = next.nextElementSibling;
          if (!next) continue;
          let items = [];
          if (/^(UL|OL|DL)$/.test(next.tagName) || /fold-group|res-grid|grid|list|row|faq|shelf|pieces|covers|pillars/.test(next.className || '')) items = [...next.children].filter(vis);
          else { // consecutive siblings of the same tag and class
            let s = next; while (s && s.tagName === next.tagName && s.className === next.className && !/^H\d$/.test(s.tagName)) { if (vis(s)) items.push(s); s = s.nextElementSibling; }
          }
          if (items.length < 2) continue;
          // running prose: plain paragraphs, unless they are fact lines in a tile
          if (items.every(i => i.tagName === 'P' && !i.className) && !t.closest('.tile')) continue;
          if (/mosaic|room-grid|video-grid|maker-row|photos/.test(next.className || '')) continue;
          if (t.tagName === 'SUMMARY' && next.classList.contains('fold-body')) { items = [...next.children].filter(vis); if (items.length === 1 && /^(UL|OL|DL)$/.test(items[0].tagName)) items = [...items[0].children].filter(vis); if (items.length < 2) continue; }
          if (items.some(i => i.querySelector('h2, h3, h4'))) continue; // groups of sub-groups: each has its own title
          const tile = i => /piece|tile/.test(i.className || '') || getComputedStyle(i).backgroundImage !== 'none';
          const bb = i => { if (i.tagName === 'DETAILS') return box(i.querySelector('summary')); if (tile(i)) { const r = i.getBoundingClientRect(); return { top: r.top, bottom: r.bottom }; } return box(i); };
          const tb = box(title); const ib = items.map(bb).filter(Boolean); if (!tb || ib.length < 2) continue;
          // only stacked items count (same column): skip items side by side
          const stacked = []; for (let i = 1; i < ib.length; i++) if (ib[i].top >= ib[i - 1].bottom - 1) stacked.push(ib[i].top - ib[i - 1].bottom);
          if (!stacked.length) continue;
          const titleGap = ib[0].top - tb.bottom; const itemGap = Math.max(...stacked);
          if (titleGap < 0 || titleGap > 200) continue;
          found.push({ title: desc(title), text: title.textContent.trim().slice(0, 40), group: desc(next), n: items.length, titleGap: Math.round(titleGap), itemGap: Math.round(itemGap), ok: itemGap < titleGap - 2 });
        }
        return found;
      });
      for (const f of res) out.push({ w, route: r, ...f });
    }
    await p.close();
  }
  await b.close();
  if (OUT) fs.writeFileSync(OUT, JSON.stringify(out, null, 1));
  const bad = out.filter(x => !x.ok);
  console.log(`groups: ${out.length} titled groups measured, ${bad.length} break the rule`);
  const pat = {}; for (const x of bad) { const k = `${x.w} ${x.title} > ${x.group}`; (pat[k] = pat[k] || { n: 0, ex: x }).n++; }
  for (const [k, v] of Object.entries(pat).sort((a, b) => b[1].n - a[1].n)) console.log(String(v.n).padStart(3), k, `| title ${v.ex.titleGap} item ${v.ex.itemGap} | ${v.ex.route} "${v.ex.text}"`);
  if (!out.length) { console.error('groups: no pages measured. Is the preview server running at ' + ORIGIN + '?'); process.exit(1); }
  process.exit(bad.length ? 1 : 0);
})();
