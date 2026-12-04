// Token check (trial, Dec 4 2026): outside the :root token block, site-src/styles.css may not type a colour,
// a font size, a font weight, or a spacing value (margin, padding, gap) by hand. It must use a token.
// Allowed as typed: 0, auto, 1px lines, and the @font-face blocks. usage: node tools/check-tokens.cjs
const fs = require('fs'), path = require('path');
const file = path.join(__dirname, '..', 'site-src', 'styles.css');
const css = fs.readFileSync(file, 'utf8');
const problems = [];
let inRoot = false, inFace = false;
css.split('\n').forEach((line, n) => {
  if (/^\s*:root\s*\{/.test(line) || /^\s*@font-face/.test(line)) { inRoot = /:root/.test(line); inFace = /@font-face/.test(line); }
  const scan = line.replace(/\/\*.*?\*\//g, '');
  if (inRoot || inFace || /^\s*--/.test(scan)) { if (/^\s*\}/.test(line) || /\}\s*$/.test(scan)) { inRoot = false; inFace = false; } return; }
  const say = m => problems.push(`line ${n + 1}: ${m}`);
  const colours = scan.match(/#[0-9a-f]{3,8}\b|\b(rgba?|hsla?)\(/gi); if (colours) say('colour ' + colours.join(', '));
  for (const m of scan.matchAll(/font-size:\s*([^;}]+)/g)) if (!/^var\(--text-[a-z0-9]+\)$|^(inherit|1em|100%)$/.test(m[1].trim())) say('font size ' + m[1].trim());
  for (const m of scan.matchAll(/font-weight:\s*([^;}]+)/g)) if (!/^var\(--weight-[a-z]+\)$|^inherit$/.test(m[1].trim())) say('font weight ' + m[1].trim());
  for (const m of scan.matchAll(/(?:^|[\s;{])(margin|padding|gap|row-gap|column-gap)(?:-[a-z]+)?:\s*([^;}]+)/g)) {
    const bad = m[2].replace(/var\([^)]*\)|calc\([^)]*\)/g, '').split(/\s+/).filter(v => v && !/^(0|auto|1px|-?9999px)$/.test(v));
    if (bad.length) say(`${m[1]} ${bad.join(' ')}`);
  }
});
if (problems.length) { console.error(`tokens: ${problems.length} value(s) typed by hand in site-src/styles.css\n  ` + problems.join('\n  ')); process.exit(1); }
console.log('tokens: ok');
