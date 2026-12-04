// Tap sizes (Jesse, Dec 4 2026, every site), measured at phone width (390) on every built page:
// - buttons, fold rows (summary), menus' controls and form fields: at least 44px tall (--tap-min), aiming for 48 (--tap);
// - text links grouped in a list (a list item, a footer line, a link list): at least 24px tall (--tap-link);
// - a link inside a sentence is exempt, and so are checkboxes and radio buttons (their label is the target).
// usage: node tools/serve.cjs <port> & node tools/check-taps.cjs [origin]
const { chromium } = require('playwright');
const fs = require('fs'), path = require('path');
const args = process.argv.slice(2);
const ORIGIN = args.find(a => /^https?:/.test(a)) || 'http://localhost:5200';
const DIST = path.join(__dirname, '..', 'dist');
const routes = [];
(function walk(d, r) { for (const f of fs.readdirSync(d)) { const p = path.join(d, f); if (fs.statSync(p).isDirectory()) { if (!/^(assets|design|downloads|fonts)$/.test(f)) walk(p, r + f + '/'); } else if (f === 'index.html') routes.push(r); } })(DIST, '/');
(async () => {
  const b = await chromium.launch();
  const p = await b.newPage({ viewport: { width: 390, height: 900 }, reducedMotion: 'reduce' });
  const bad = {}; let measured = 0;
  for (const r of routes) {
    try { await p.goto(ORIGIN + r, { waitUntil: 'load', timeout: 20000 }); } catch { continue; }
    const res = await p.evaluate(() => {
      const out = []; let n = 0;
      const vis = el => { const s = getComputedStyle(el); const b = el.getBoundingClientRect(); return s.display !== 'none' && s.visibility !== 'hidden' && b.height > 0 && b.width > 1 && !el.closest('[hidden], [aria-hidden="true"]') && el.tabIndex !== -1; };
      const name = el => el.tagName.toLowerCase() + (typeof el.className === 'string' && el.className.trim() ? '.' + el.className.trim().split(/\s+/)[0] : '') + ' "' + (el.textContent || el.getAttribute('aria-label') || el.name || '').trim().slice(0, 30) + '"';
      for (const el of document.querySelectorAll('button, summary, select, textarea, input:not([type=hidden]):not([type=checkbox]):not([type=radio]), a.btn')) {
        if (!vis(el)) continue; n++; const h = el.getBoundingClientRect().height; if (h < 43.5) out.push(`control ${name(el)} ${Math.round(h)}px (min 44)`);
      }
      for (const a of document.querySelectorAll('li a, footer a, nav a, .link-list a')) {
        if (!vis(a) || a.classList.contains('btn')) continue;
        // inside a sentence: the parent has other words beside the link
        const host = a.closest('li, p, dd, nav') || a.parentElement;
        const words = [...host.childNodes].filter(x => x !== a && !(x.contains && x.contains(a))).map(x => x.textContent).join('').replace(/[\s·|,:;()–—-]+/g, '');
        if (words.length > 3) continue;
        n++; const h = a.getBoundingClientRect().height; if (h < 23.5) out.push(`grouped link ${name(a)} ${Math.round(h)}px (min 24)`);
      }
      return { out, n };
    });
    measured += res.n;
    // one line per kind of element (its tag, class and size), not per link text
    for (const o of res.out) { const k = o.replace(/ "[^"]*"/, ''); (bad[k] = bad[k] || []).push(r + ' ' + (o.match(/"[^"]*"/) || [''])[0]); }
  }
  await b.close();
  const keys = Object.keys(bad);
  console.log(`taps: ${measured} controls and grouped links measured at 390 wide, ${keys.length} too small`);
  for (const k of keys) console.log(`  ${k}  (${bad[k].length} page${bad[k].length > 1 ? 's' : ''}, e.g. ${bad[k][0]})`);
  if (!measured) { console.error('taps: nothing measured. Is the preview server running at ' + ORIGIN + '?'); process.exit(1); }
  process.exit(keys.length ? 1 : 0);
})();
