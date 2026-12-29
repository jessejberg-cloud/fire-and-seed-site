// Builds the static Fire & Seed site into ../dist (Netlify publishes dist/).
// node tools/build-site.cjs
// Version 1 holds one thing: hand-turned Brainspotting pointers. Other shelves come later.
const fs = require('fs');
const path = require('path');
const mark = require('./mark.cjs');

const ROOT = path.resolve(__dirname, '..');
const SRC = path.join(ROOT, 'site-src');
const DIST = path.join(ROOT, 'dist');

// ---------------------------------------------------------------- facts (change here, nowhere else)
const ORIGIN = 'https://fireandseed.com';            // confirmed by Jesse 2026-11-02
const EMAIL = 'jesse@intrinsicchange.com';             // confirmed by Jesse 2026-11-02
const ORDER_MAILTO = `mailto:${EMAIL}?subject=${encodeURIComponent('Brainspotting pointer')}`;
const MAKER = 'Jesse Jonesberg';
const YEAR = 2026;
const KITS = [
  { name: 'Domestic hardwood kit', price: 160, woods: 'Walnut, white walnut, oak or ash' },
  { name: 'Exotic hardwood kit', price: 180, woods: 'Olive wood' },
];
// Ready-to-ship pointers. Shown only when this list has something in it.
const READY = [];
// Wide Margin (Dec 2026 update): the first Fire & Seed product, sold on Google Play.
const WM_PRICE = '4.99';
const PLAY_URL = '';   // the Play listing link, once the app is public. Empty: plain words "On Google Play: coming soon."
// One real Play screenshot inside the drawn phone on the shelf (Jesse, Dec 16 2026). Empty until Jesse uploads the Play
// screenshots; then e.g. '/assets/wide-margin/shot-1.webp'. WM_SHOTS (below) holds the Wide Margin page's four.
const WM_SHELF_SHOT = '/assets/wide-margin/dashboard.webp';
// The visual timer (Jesse, Dec 23 2026): a second app, coming soon. Its name and address are set only here.
// No price is shown yet (Jesse, Dec 23 2026: no prices listed yet).
// VT_NAME is the store name; VT_SHORT is used on the shelf and wherever space is tight.
const VT_NAME = 'Wide Margin: Visual Timer';
const VT_SHORT = 'Visual Timer';
const VT_URL = '/visual-timer/';
const VT_PRIVACY = '/visual-timer/privacy/';   // Google Play and the app open this address: never move it.
const TESTERS = '/wide-margin/testers/';
const VT_TESTERS = '/visual-timer/testers/';
// Hidden from search (Jesse, Dec 16 2026: invite-only feel): noindex, and left out of sitemap.xml and llms.txt.
const NOINDEX = new Set([TESTERS, '/wide-margin/testers/thanks/', '/wide-margin/notify-thanks/', VT_TESTERS, `${VT_TESTERS}thanks/`]);

const esc = s => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

// ---------------------------------------------------------------- the silver seam (gintsugi): a fine, uneven line
function seam(seed, w = 220) {
  let x = 0, d = 'M0,6', s = seed;
  const rnd = () => (s = (s * 9301 + 49297) % 233280) / 233280;
  while (x < w) { x += 14 + rnd() * 22; d += `L${Math.min(x, w).toFixed(1)},${(3 + rnd() * 6).toFixed(1)}`; }
  return `<svg class="seam" viewBox="0 0 ${w} 12" aria-hidden="true" focusable="false"><path d="${d}"/></svg>`;
}

// ---------------------------------------------------------------- page shell
// Brief (Dec 4 2026): four flat pages. Jesse, Dec 17 2026: the menu is Shelves · About · Become a tester; Connect folds
// into About (/connect/ redirects there), and the tester sign-up is the site's main job for now.
const NAV = [['/shelves/', 'Shelves'], ['/about/', 'About'], [TESTERS, 'Become a tester']];

function page({ url, title, description, body, schema = [], image = '/assets/og-image.jpg', script = '' }) {
  const here = href => url === href || (href === '/shelves/' && /^\/(wide-margin|visual-timer|mi-path|ceu-tracker|brainspotting-pointers)\//.test(url) && !url.startsWith(TESTERS) && !url.startsWith(VT_TESTERS));
  const nav = NAV.map(([href, label]) =>
    `<a href="${href}"${here(href) ? ' aria-current="page"' : ''}>${label}</a>`).join('');
  const ld = schema.map(s => `<script type="application/ld+json">${JSON.stringify(s)}</script>`).join('\n');
  return `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${esc(title)}</title>
<meta name="description" content="${esc(description)}">
${NOINDEX.has(url) ? '<meta name="robots" content="noindex">' : `<link rel="canonical" href="${ORIGIN}${url}">`}
<meta property="og:type" content="website">
<meta property="og:site_name" content="Fire &amp; Seed">
<meta property="og:title" content="${esc(title)}">
<meta property="og:description" content="${esc(description)}">
<meta property="og:url" content="${ORIGIN}${url}">
<meta property="og:image" content="${ORIGIN}${image}">
<meta name="twitter:card" content="summary_large_image">
<meta name="theme-color" content="#ece7df">
<link rel="icon" href="/assets/brand/mark.svg" type="image/svg+xml">
<link rel="preload" href="/assets/fonts/alfa-slab-one-latin-400-normal.woff2" as="font" type="font/woff2" crossorigin>
<link rel="stylesheet" href="/styles.css">
<link rel="stylesheet" href="/shelves.css">
${script ? `<script src="${script}" defer></script>` : ''}
${ld}
</head>
<body>
<a class="skip" href="#main">Skip to content</a>
<header class="top">
  <a class="brand" href="/">${mark.line()}</a>
  <nav aria-label="Main">${nav}</nav>
</header>
${INK_DEFS}
<main id="main">
${body}
</main>
<footer class="foot">
  ${seam(7, 160)}
  <p><a href="/shelves/">Shelves</a> · <a href="/wide-margin/">Wide Margin</a> · <a href="${VT_URL}">${VT_SHORT}</a> · <a href="/brainspotting-pointers/">Brainspotting pointers</a> · <a href="/about/">About</a></p>
  <p><a href="/wide-margin/privacy/">Wide Margin privacy</a> · <a href="${VT_PRIVACY}">${VT_SHORT} privacy</a> · <a href="/privacy/">Site privacy</a> · <a href="/terms/">Shop terms</a></p>
  <p><a href="mailto:${EMAIL}">${EMAIL}</a></p>
  <p class="small">© ${YEAR} Fire &amp; Seed · Made by hand by ${MAKER}</p>
</footer>
</body>
</html>
`;
}

// ---------------------------------------------------------------- schema
const ORG = {
  '@type': 'Organization', '@id': `${ORIGIN}/#org`, name: 'Fire & Seed', url: `${ORIGIN}/`,
  logo: `${ORIGIN}/assets/brand/mark.png`, email: EMAIL,
  founder: { '@id': `${ORIGIN}/#jesse` },
  description: 'Fire & Seed is where Jesse Jonesberg shares things he makes by hand, starting with hand-turned Brainspotting pointers.',
};
const PERSON = {
  '@type': 'Person', '@id': `${ORIGIN}/#jesse`, name: MAKER,
  jobTitle: 'Therapist, Brainspotting practitioner and woodworker',
  knowsAbout: ['Brainspotting', 'Woodturning'],
  worksFor: { '@id': `${ORIGIN}/#org` },
};
const crumbs = (...items) => ({
  '@context': 'https://schema.org', '@type': 'BreadcrumbList',
  itemListElement: items.map(([name, url], i) => ({ '@type': 'ListItem', position: i + 1, name, item: `${ORIGIN}${url}` })),
});

// ---------------------------------------------------------------- the FAQ (also feeds FAQPage schema)
const FAQ = [
  ['What is a Brainspotting pointer?',
    'It is the small wand a Brainspotting practitioner holds up to guide where the client looks. The client follows the tip with their eyes, and the practitioner notices which spots in the visual field stand out. A good pointer is light, steady, easy to see, and quiet in the hand.'],
  ['What makes these different from other pointers?',
    'Each one is hand-turned on a lathe, one at a time, by a therapist who uses Brainspotting in his own practice. The handle is solid hardwood finished with oil and wax, and the tips are recycled glass on magnets so they swap in a second. No two handles have the same grain.'],
  ['Can I choose the wood?',
    'Yes. Walnut, white walnut, oak, ash and olive are the woods I turn most often. If you have another wood in mind, ask me and I will tell you whether I can get it.'],
  ['Can I choose the tips?',
    'Yes. The kit comes with three large interchangeable glass tips, and you pick the colors. You can add up to five small glass beads, or a handful of stones with magnets, glue and instructions. I can glue the tips for you or send them for you to put together.'],
  ['Does it telescope? Does it fit in a pocket?',
    'Yes to both. The pointer telescopes, so it extends out for sessions and closes down small. Closed, it is smaller than a typical telescoping pointer and fits in a pocket or a bag. It comes with a leather storage bag.'],
  ['Can I order one as a gift?',
    'Yes. A pointer can be a gift for a colleague or for someone finishing their Brainspotting training. Tell me who it is for and what they like, and I can help you choose.'],
  ['How do I order?',
    `Email me at ${EMAIL}. Tell me the wood and the tip colors you like, or tell me what you are not sure about. We talk it through until the plan feels right to you.`],
  ['How do I pay?',
    'By Venmo or PayPal. For a custom order, half is paid as a deposit before I start, and the balance is paid when your pointer is finished. I ship as soon as I can, at most 3 business days after your pointer is made and paid for. Email me with any questions about your order. I try to answer quickly.'],
  ['Are shipping and tax included?',
    'Yes. The price you see is the price you pay.'],
  ['How long does a custom pointer take?',
    'It depends on the wood and on what else is on the lathe. I will give you an honest time frame when we talk.'],
  ['What if I am not happy with it?',
    'Tell me. I work with each person until they are happy with their pointer.'],
  ['How do I care for the wood?',
    'Keep it dry, and do not leave it in a hot car or in direct sun. Store it in its leather bag. If the wood looks dry, rub in a little of the beeswax from the kit with a soft cloth. Over time the wood deepens in color.'],
];

// ---------------------------------------------------------------- shelves (design brief, Dec 4 2026)
// One scrolling page, one band per shelf, modelled on the Wide Margin notebook shelf and printed in block-print ink.
// Shelf names are placeholders (Jesse). Order: software first (business plan, December 2026 update).
// Each item stands on a carved plank as itself; the object and its shelf tag open the item's own page.
// Dec 16 2026 (Chat summary): shelves sorted by material, Tools, Objects, Paper. A shelf is a picture; its note fades in only
// when the shelf is picked (hover, focus or a tap). Notes are drafts, not yet confirmed by Jesse.
const ALL_SHELVES = [
  { id: 'tools', name: 'Tools', note: 'Apps I build and use myself.',
    items: [{ title: 'Wide Margin', foot: `$${WM_PRICE}`, href: '/wide-margin/', kind: 'phone', ink: 'sage' },
      { title: VT_SHORT, foot: 'Coming soon', href: VT_URL, kind: 'timer', ink: 'teal' }] },
  { id: 'objects', name: 'Objects', note: 'Things I make by hand.',
    items: [{ title: 'Brainspotting pointers', foot: `From $${Math.min(...KITS.map(k => k.price))}`, href: '/brainspotting-pointers/', kind: 'pointer', ink: 'brown' }] },
  { id: 'paper', name: 'Paper', note: 'Guides, checklists and posters.', items: [] },
];
// Jesse, Dec 17 2026: an empty shelf is hidden for now (Paper), on the home page and on /shelves/.
const SHELVES = ALL_SHELVES.filter(s => s.items.length);
// Each thing on a shelf is drawn as itself (Jesse, Dec 4 2026: "Other things go on shelves besides books"), cut as a
// block print: a few hand-placed shapes in ink, then the ink filter wobbles the edges and knocks paper grain out.
// Fills come from shelves.css (.o-body, .o-deep, .o-paper, .o-line, .o-red), so each shelf's ink is a token.
const P = pts => `M${pts.map(p => p.join(',')).join('L')}Z`;
const OBJECTS = {
  // Wide Margin: a phone standing on a small ledge. Its screen is one real Play screenshot (WM_SHELF_SHOT, laid over the ink,
  // not through the ink filter, so it stays sharp) or, until that file exists, a ruled page with a wide red margin line.
  // The screen is about 9:16, like the Play screenshots.
  phone: { w: 150, h: 262, svg: () => {
    const lines = [52, 72, 92, 112, 132, 152, 172, 192].map((y, k) => {
      const end = [122, 114, 120, 104, 119, 116, 98, 118][k];
      return `<path class="o-line" d="${P([[50, y], [end, y - 1], [end, y + 2], [50, y + 3]])}"/>`;
    }).join('');
    return `<path class="o-deep" d="${P([[20, 262], [132, 262], [124, 244], [28, 246]])}"/>
<path class="o-body" d="${P([[13, 9], [76, 5], [137, 4], [139, 128], [141, 244], [76, 246], [10, 247], [12, 126]])}"/>
<path class="o-paper" d="${P([[22, 27], [128, 25], [129, 124], [130, 223], [21, 225], [22, 126]])}"/>
${WM_SHELF_SHOT ? '' : `<path class="o-red" d="${P([[40, 27], [44, 27], [45, 224], [41, 224]])}"/>
${lines}`}
<path class="o-paper" d="${P([[60, 13], [92, 12], [92, 16], [60, 17]])}"/>`;
  }, over: () => WM_SHELF_SHOT
    ? `<image href="${WM_SHELF_SHOT}" x="24" y="28" width="104" height="194" preserveAspectRatio="xMidYMid slice"/>` : '' },
  // The visual timer (Jesse, Dec 23 2026): the same kind of phone, on its side, in the teal of the app's icon, with a real
  // screen of the timer laid over the ink.
  timer: { w: 236, h: 150, svg: () => `<path class="o-deep" d="${P([[62, 150], [176, 150], [166, 131], [72, 132]])}"/>
<path class="o-body" d="${P([[5, 6], [118, 3], [231, 5], [232, 70], [230, 134], [118, 136], [4, 135], [6, 70]])}"/>
<path class="o-paper" d="${P([[25, 18], [118, 16], [217, 17], [218, 70], [217, 122], [118, 123], [24, 122], [25, 70]])}"/>
<path class="o-paper" d="${P([[12, 56], [16, 56], [16, 84], [12, 84]])}"/>`,
    over: () => '<image href="/assets/visual-timer/shelf.webp" x="28" y="20" width="187" height="100" preserveAspectRatio="xMidYMid slice"/>' },
  // a Brainspotting pointer standing in a wooden block: turned handle, telescoping rod, a glass tip
  pointer: { w: 120, h: 380, svg: () => `<path class="o-body" d="${P([[16, 380], [106, 380], [100, 334], [22, 337]])}"/>
<path class="o-paper" d="${P([[26, 352], [96, 350], [96, 353], [26, 355]])}"/>
<path class="o-body" d="${P([[52, 336], [53, 300], [55, 262], [57, 246], [65, 246], [67, 262], [69, 300], [70, 336]])}"/>
<path class="o-deep" d="${P([[53, 288], [69, 288], [69, 294], [53, 294]])}"/>
<path class="o-deep" d="${P([[55, 248], [67, 248], [66.5, 170], [55.5, 170]])}"/>
<path class="o-deep" d="${P([[53.5, 173], [68.5, 173], [68.5, 165], [53.5, 165]])}"/>
<path class="o-deep" d="${P([[56.5, 168], [65.5, 168], [65, 96], [57, 96]])}"/>
<path class="o-deep" d="${P([[55, 99], [67, 99], [67, 92], [55, 92]])}"/>
<path class="o-deep" d="${P([[57.8, 95], [64.2, 95], [64, 60], [58, 60]])}"/>
<circle class="o-red" cx="61" cy="48" r="16"/>
<circle class="o-paper" cx="55" cy="42" r="4"/>` },
};
const objectSvg = (it, scale = 1) => { const o = OBJECTS[it.kind];
  return `<svg viewBox="0 0 ${o.w} ${o.h}" width="${Math.round(o.w * scale)}" height="${Math.round(o.h * scale)}" aria-hidden="true" focusable="false"><g filter="url(#ink-spine)">${o.svg()}</g>${o.over ? o.over() : ''}</svg>`; };
// The ink: the same recipe as the mark (tools/mark.cjs): wobbled edges, then paper grain knocked out of the ink.
const INK_DEFS = `<svg class="ink-defs" width="0" height="0" aria-hidden="true" focusable="false"><defs>
<filter id="ink-spine" x="-6%" y="-3%" width="112%" height="106%" color-interpolation-filters="sRGB">
<feTurbulence type="fractalNoise" baseFrequency="0.045" numOctaves="2" seed="17" result="w"/>
<feDisplacementMap in="SourceGraphic" in2="w" scale="5" xChannelSelector="R" yChannelSelector="G" result="rough"/>
<feTurbulence type="fractalNoise" baseFrequency="0.7" numOctaves="2" seed="5" result="g"/>
<feColorMatrix in="g" type="matrix" values="0 0 0 0 0  0 0 0 0 0  0 0 0 0 0  -3 0 0 0 2.7" result="m"/>
<feComposite in="rough" in2="m" operator="in"/></filter>
<filter id="ink-plank" x="-2%" y="-40%" width="104%" height="180%" color-interpolation-filters="sRGB">
<feTurbulence type="fractalNoise" baseFrequency="0.015 0.06" numOctaves="3" seed="31" result="w"/>
<feDisplacementMap in="SourceGraphic" in2="w" scale="4" xChannelSelector="R" yChannelSelector="G" result="rough"/>
<feTurbulence type="fractalNoise" baseFrequency="0.012 0.5" numOctaves="2" seed="9" result="g"/>
<feColorMatrix in="g" type="matrix" values="0 0 0 0 0  0 0 0 0 0  0 0 0 0 0  -3.4 0 0 0 2.9" result="m"/>
<feComposite in="rough" in2="m" operator="in"/></filter>
<filter id="wood-grain" x="0" y="0" width="100%" height="100%" color-interpolation-filters="sRGB">
<feTurbulence type="fractalNoise" baseFrequency="0.0035 0.42" numOctaves="3" seed="23" result="n"/>
<feColorMatrix in="n" type="matrix" values="0 0 0 0 0.29  0 0 0 0 0.2  0 0 0 0 0.15  1.6 0 0 0 -0.62"/>
<feComposite in2="SourceGraphic" operator="in"/></filter>
<filter id="ink-box" x="-3%" y="-8%" width="106%" height="116%" color-interpolation-filters="sRGB">
<feTurbulence type="fractalNoise" baseFrequency="0.03" numOctaves="2" seed="41" result="w"/>
<feDisplacementMap in="SourceGraphic" in2="w" scale="7" xChannelSelector="R" yChannelSelector="G" result="rough"/>
<feTurbulence type="fractalNoise" baseFrequency="0.8" numOctaves="2" seed="3" result="g"/>
<feColorMatrix in="g" type="matrix" values="0 0 0 0 0  0 0 0 0 0  0 0 0 0 0  -2.6 0 0 0 2.55" result="m"/>
<feComposite in="rough" in2="m" operator="in"/></filter>
</defs></svg>`;
const item = (it, i) => `<a class="item ink-${it.ink}" href="${it.href}" tabindex="-1" aria-hidden="true" style="--w:${OBJECTS[it.kind].w}px;--i:${i}">${objectSvg(it)}</a>`;
const tag = it => `<span class="tag" style="--w:${OBJECTS[it.kind].w}px"><a href="${it.href}">${esc(it.title)}</a><span class="tag-foot">${esc(it.foot)}</span></span>`;
// The shelf board (Jesse, Dec 17 2026: "make it a dark brown that's close to black ... more like a dark wood"): a lit top edge,
// a front face with long grain (stretched noise, filter wood-grain in INK_DEFS) and a soft shadow under it.
const plank = '<span class="plank" aria-hidden="true"><svg viewBox="0 0 1000 24" preserveAspectRatio="none" focusable="false"><rect class="wood-top" width="1000" height="6"/><rect class="wood-face" y="5" width="1000" height="19"/><rect y="5" width="1000" height="19" filter="url(#wood-grain)"/></svg></span>';
const shelfBand = (s, n) => `
<section class="shelf-band band-${s.id}" id="${s.id}" aria-labelledby="${s.id}-name" data-pick>
  <div class="shelf-inner">
    <h2 id="${s.id}-name">${esc(s.name)}</h2>
    <div class="shelf-row">${s.items.map(item).join('\n')}</div>
    ${plank}
    <p class="shelf-tags">${s.items.map(tag).join('')}</p>
    <p class="shelf-note">${esc(s.note)}</p>
  </div>
</section>`;
// The home page's one shelf (Jesse, Dec 17 2026): a single dark wood board all the way across, each thing standing on it as
// itself. No heading on screen; a thing's shelf name ("Tools", "Objects") and its title show only on hover, keyboard focus,
// or a tap on the shelf (shelves.js adds .picked).
const homeShelf = () => `<section class="home-shelf" aria-labelledby="shelf-h" data-pick>
  <h2 id="shelf-h" class="visually-hidden">Shelves</h2>
  <div class="ledge">${SHELVES.flatMap(s => s.items.map(it => `
    <a class="ledge-item ink-${it.ink}" href="${it.href}">
      <span class="ledge-obj" aria-hidden="true">${objectSvg(it, it.kind === 'pointer' ? 0.74 : 1)}</span>
      <span class="ledge-label"><span class="ledge-shelf">${esc(s.name)}</span> <span class="ledge-title">${esc(it.title)}</span></span>
    </a>`)).join('')}
  </div>
  ${plank}
  <span class="brackets" aria-hidden="true"><span></span><span></span></span>
</section>`;
const WM_PRICE_LINE = `$${WM_PRICE} once. On Google Play: coming soon.`;
const testerButton = (href = TESTERS) => `<p><a class="button" href="${href}">Sign up to become a tester</a></p>`;
// The approved intro line (Jesse, Dec 17 2026, "yes"), in a stamped box under the mark, with no title.
const INTRO = 'A small, growing shop of things I make by hand. Simple, well made and easy to use, for every kind of brain.';

// ---------------------------------------------------------------- pages
const pages = {};

pages['/'] = page({
  url: '/',
  script: '/shelves.js',
  title: 'Fire & Seed | Hand-turned Brainspotting pointers by Jesse Jonesberg',
  description: 'Fire & Seed is where Jesse Jonesberg, a therapist and Brainspotting practitioner, shares the things he makes by hand. Right now that is custom, hand-turned wooden Brainspotting pointers.',
  schema: [{ '@context': 'https://schema.org', '@graph': [ORG, PERSON, {
    '@type': 'WebSite', '@id': `${ORIGIN}/#site`, url: `${ORIGIN}/`, name: 'Fire & Seed', publisher: { '@id': `${ORIGIN}/#org` },
  }] }],
  body: `
<section class="hero">
  <h1 class="visually-hidden">Fire &amp; Seed</h1>
  <div class="hero-mark">${mark.lockup({ id: 'hero', title: 'Fire and Seed: a red flame behind a brown sequoia cone, beside the words FIRE and SEED' })}</div>
  <p class="motto">Some seeds only open in fire.</p>
</section>

<p class="intro"><span class="intro-ink" aria-hidden="true"></span><span class="intro-text">${esc(INTRO)}</span></p>

<section class="news" aria-labelledby="news-h">
  <h2 id="news-h" class="news-label">New</h2>
  <p><a href="/wide-margin/">Wide Margin</a>, a simple, visual day planner app. Testers wanted.</p>
  ${testerButton()}
  <p class="news-next">Coming soon: <a href="${VT_URL}">${VT_SHORT}</a>, a simple way to see how much time is left.</p>
</section>

${homeShelf()}
`,
});

const kitRows = KITS.map(k => `<li><span class="kit-name">${k.name}</span><span class="kit-woods">${k.woods}</span><span class="kit-price">$${k.price}</span></li>`).join('');
const ready = READY.length ? `
<section class="band" id="ready">
  ${seam(29)}
  <h2>Ready to ship</h2>
  <ul class="plain">${READY.map(r => `<li>${esc(r)}</li>`).join('')}</ul>
</section>` : '';

pages['/brainspotting-pointers/'] = page({
  url: '/brainspotting-pointers/',
  title: 'Handmade Wooden Brainspotting Pointers | Fire & Seed',
  description: 'Custom, pocket-sized telescoping Brainspotting pointers, hand-turned from wood by a therapist and Brainspotting practitioner. Choose your wood and tips. From $160.',
  schema: [
    { '@context': 'https://schema.org', '@graph': [ORG, PERSON, {
      '@type': 'Product', '@id': `${ORIGIN}/brainspotting-pointers/#pointer`,
      name: 'Hand-turned Brainspotting pointer kit',
      description: 'A custom, pocket-sized telescoping Brainspotting pointer with a handle hand-turned from solid hardwood, with interchangeable magnetized recycled glass tips, a leather storage bag, a tip pouch, a microfiber cloth, a beeswax tin and a care card. Choice of wood and tip colors.',
      image: ['tip', 'beads', 'kit'].map(n => `${ORIGIN}/assets/photos/pointer-${n}.webp`),
      brand: { '@type': 'Brand', name: 'Fire & Seed' },
      manufacturer: { '@id': `${ORIGIN}/#jesse` },
      material: 'Hardwood (walnut, white walnut, oak, ash or olive), recycled glass, steel',
      category: 'Brainspotting pointer',
      offers: {
        '@type': 'AggregateOffer', priceCurrency: 'USD',
        lowPrice: Math.min(...KITS.map(k => k.price)), highPrice: Math.max(...KITS.map(k => k.price)), offerCount: KITS.length,
        availability: 'https://schema.org/MadeToOrder',
        seller: { '@id': `${ORIGIN}/#org` },
        url: `${ORIGIN}/brainspotting-pointers/`,
      },
    }] },
    {
      '@context': 'https://schema.org', '@type': 'FAQPage',
      mainEntity: FAQ.map(([q, a]) => ({ '@type': 'Question', name: q, acceptedAnswer: { '@type': 'Answer', text: a } })),
    },
    crumbs(['Home', '/'], ['Brainspotting pointers', '/brainspotting-pointers/']),
  ],
  body: `
<article class="product">
<header class="product-head">
  <p class="eyebrow">Made to order</p>
  <h1>Handmade wooden Brainspotting pointers</h1>
  <p class="lede">As a Brainspotting practitioner and woodworker, I wanted a pointer made from natural materials that is comfortable, portable and easy to change. So I made one.</p>
  <p>I turn each pointer by hand from solid hardwood, with a telescoping rod that extends for sessions and closes down small enough for a pocket. You choose the wood and the glass tips, and I work with you until you are happy with it. It is made to wear in, not wear out.</p>
  <p><a class="button" href="${ORDER_MAILTO}">Email me about a pointer</a></p>
</header>

<div class="photos">
  <img src="/assets/photos/pointer-tip-sq.webp" width="560" height="560" alt="A blue recycled glass tip on the end of a Brainspotting pointer">
  <img src="/assets/photos/pointer-beads-sq.webp" width="560" height="560" alt="A dark red hardwood pointer resting on a log, with glass beads in many colors around it">
  <img src="/assets/photos/pointer-kit-sq.webp" width="560" height="560" alt="An olive wood pointer kit: leather bag, cloth, glass tips in a pouch and a beeswax tin">
</div>

<section class="band">
  ${seam(5)}
  <h2>Choose your wood</h2>
  <ul class="kits">${kitRows}</ul>
  <p class="note">Shipping and tax are included. Have another wood in mind? Ask me.</p>
</section>

<section class="band">
  ${seam(13)}
  <h2>Choose your tips and toppers</h2>
  <ul class="plain">
    <li>Three large glass tips, in the colors you pick</li>
    <li>Up to five small glass beads, if you want them</li>
    <li>Or a handful of stones, with magnets, glue and instructions</li>
    <li>Other colors on request</li>
  </ul>
  <p class="note">The tips are recycled glass on magnets, so they swap in a second. I can glue them for you, or you can put them together yourself.</p>
</section>

<section class="band">
  ${seam(17)}
  <h2>What comes in the kit</h2>
  <ul class="plain">
    <li>Your hand-turned wooden pointer</li>
    <li>A labeled leather storage bag</li>
    <li>Three interchangeable magnetized glass tips</li>
    <li>A tip pouch</li>
    <li>A microfiber cloth</li>
    <li>A tin of beeswax for the wood</li>
    <li>A care card</li>
  </ul>
</section>
${ready}
<section class="band">
  ${seam(19)}
  <h2>How an order works</h2>
  <ol class="steps">
    <li><b>Email me.</b> Tell me the wood and colors you like, or what you are unsure about.</li>
    <li><b>We settle the details.</b> We talk it through until the plan feels right to you.</li>
    <li><b>I turn your pointer.</b> Half is paid as a deposit before I start.</li>
    <li><b>It ships.</b> You pay the balance by Venmo or PayPal. I ship it as soon as I can, at most 3 business days after it is made and paid for.</li>
  </ol>
</section>

<section class="band maker">
  ${seam(23)}
  <h2>Who makes them</h2>
  <div class="maker-row">
    <img src="/assets/photos/jesse-about.webp" width="480" height="682" alt="Jesse Jonesberg in a knit cap, smiling and holding out a hand-turned wooden pen">
    <p>I am ${MAKER}, a therapist and Brainspotting practitioner. I use a pointer in my own sessions, and I wanted one that felt grounded and personal. Every pointer here comes off my own lathe.</p>
  </div>
</section>

<section class="band" id="faq">
  ${seam(31)}
  <h2>Questions</h2>
  ${FAQ.map(([q, a]) => `<details><summary>${esc(q)}</summary><p>${esc(a)}</p></details>`).join('\n  ')}
</section>

<section class="band end">
  <p><a class="button" href="${ORDER_MAILTO}">Email me about a pointer</a></p>
  <p class="note"><a href="mailto:${EMAIL}">${EMAIL}</a></p>
</section>
</article>
`,
});

// About (Jesse, Dec 17 2026; words approved "yes"): the shop in general terms, then a short, human "About me".
// Connect folds in here; /connect/ redirects. The only link to his other work is Intrinsic Change (the shop stays apart from
// his therapy practice).
pages['/about/'] = page({
  url: '/about/',
  title: 'About | Fire & Seed',
  description: 'Fire & Seed is a small online shop for things Jesse Jonesberg makes by hand. It is new and still growing.',
  schema: [{ '@context': 'https://schema.org', '@graph': [ORG, PERSON, {
    '@type': 'AboutPage', '@id': `${ORIGIN}/about/#page`, url: `${ORIGIN}/about/`, name: 'About Fire & Seed',
    about: { '@id': `${ORIGIN}/#org` }, mainEntity: { '@id': `${ORIGIN}/#jesse` },
  }] }, crumbs(['Home', '/'], ['About', '/about/'])],
  body: `
<article class="about">
<section class="band first-tight">
  <h1>About</h1>
  <p class="lede">Fire &amp; Seed is a small online shop for things I make by hand. It is new and still growing, and more items will appear here as I make them.</p>
  <p>For a custom woodworking piece, email me at <a href="mailto:${EMAIL}">${EMAIL}</a>.</p>
</section>
<section class="band maker">
  ${seam(37)}
  <h2>About me</h2>
  <div class="maker-row">
    <img src="/assets/photos/jesse-about.webp" width="480" height="682" alt="Jesse Jonesberg in a knit cap, smiling and holding out a hand-turned wooden pen">
    <div>
      <p>I love to create. I put a lot of care into everything I make by hand, and I make each thing to work for every kind of brain. I am passionate about making the world a better place, and helping others do the same, through training, therapy, the things I make and the ideas I share. I also play upright bass and guitar, work with wood, and love making things and collaborating with people.</p>
      <p>To learn more about my training work, visit <a href="https://intrinsicchange.com/">Intrinsic Change</a>.</p>
    </div>
  </div>
</section>
</article>
`,
});

// ---------------------------------------------------------------- the shelves page
pages['/shelves/'] = page({
  url: '/shelves/',
  title: 'Shelves | Fire & Seed',
  description: 'Everything Fire & Seed makes, one shelf at a time: the Wide Margin app, a visual timer app and hand-turned Brainspotting pointers.',
  script: '/shelves.js',
  schema: [crumbs(['Home', '/'], ['Shelves', '/shelves/'])],
  body: `
<h1 class="visually-hidden">Shelves</h1>
<div class="shelves">${SHELVES.map(shelfBand).join('\n')}
</div>
`,
});

// ---------------------------------------------------------------- Wide Margin (the app's product page)
// Brief (Dec 4 2026): headline, real screenshots, short origin story, $4.99 one time, short FAQ, the action top and bottom.
// Words: Jesse's, from his Claude Chat summary (Dec 16 2026). Before launch the only action is the tester button, and
// "On Google Play: coming soon" is plain words, never a greyed-out Google badge (Google's badge rules). At launch, set PLAY_URL:
// the price line then carries the real, linked badge.
const playBadge = () => PLAY_URL
  ? `<a class="play-badge" href="${PLAY_URL}"><img src="/assets/brand/google-play-badge.png" width="646" height="250" alt="Get it on Google Play"></a>`
  : '';
// The four screenshot spots. Jesse's 8 Play screenshots go here (placement and captions: website project proposes, Jesse approves).
const WM_SHOTS = [   // [file, caption]: Jesse's Play screenshots (Dec 17 2026), 540x960 WebP, no metadata
  ['/assets/wide-margin/calendar.webp', 'Calendar'], ['/assets/wide-margin/todos.webp', 'To-dos'],
  ['/assets/wide-margin/notebooks.webp', 'Notebooks'], ['/assets/wide-margin/notebook-page.webp', 'A notebook page'],
];
const WM_FAQ = [
  ['Is it a subscription?', `No. Wide Margin costs $${WM_PRICE}, paid once on Google Play. There is no subscription and there are no ads.`],
  ['Is it on iPhone?', 'Not yet. The iPhone version is in progress. Use Notify me to hear when it is out.'],
  ['What leaves my phone?', 'What you write, say and plan stays on your phone. The app itself sends only an update check. If you turn on Calendar, your events go to the calendar on your phone, and your Google account may sync them with Google Calendar. The privacy page lists every detail.'],
  ['Will it get updates?', 'Yes. I plan to keep working on the app to make it better.'],
  ['What does the price include?', 'Version 1 of Wide Margin and the updates that follow. No subscription, no ads, no account and no tech support line.'],
  ['How do I get help?', `Email me at ${EMAIL}. Feedback is welcome, and I fix problems when I can. There is no tech support line.`],
  ['Where are the version notes?', 'Under "What is in version 1.0" on this page, and in the update notes on Google Play.'],
  ['Is it therapy?', 'No. Wide Margin is a planner. It is not therapy, treatment or medical advice.'],
  ['Can I get a refund?', `In the first 48 hours, ask Google Play. After that, email me at ${EMAIL} within 7 days of buying and I will refund the full price.`],
];
const WM_V1 = [
  ['Calendar.', 'A simple, low-stress calendar that shows your day on one screen. It syncs and works well with Google Calendar, and does the everyday things Google Calendar does. It adds transition time before and after events, and lets you set a custom bell for each event.'],
  ['To-dos.', 'Designed to avoid overwhelm and pressure. To-dos shows what you would like to get done today, tomorrow and later, in a simple, calm, visual way.'],
  ['Notebooks.', 'A place for longer writing, journaling and general notes. You can organize and sort notebooks in the notebook library. Notebooks offer basic word processing, a table of contents and tabs. Everything is always saved to your phone.'],
  ['Bells.', 'Choose the tone, how often and how long, or record your own sound for any alarm or reminder.'],
  ['Catch thoughts.', 'Catch ideas and important items with one tap, the moment they come to mind. Speak or type, then choose where in the app they are saved.'],
  ['Home screen widget.', 'See your day at a glance, catch ideas and add to-dos from your home screen.'],
];
const WM_NOT_YET = [
  'Sync between devices.',
  'Adding guests and making video meeting links in the app. You can still join video meetings from the app, and set them up in Google Calendar.',
  'iPhone: in progress, not yet in formal testing.',
  'E-ink tablets, such as Boox: in progress. Formal testing will follow the iPhone release.',
];
// Netlify Forms (Jesse, Dec 16 2026): a hidden trap field, Netlify's spam filter (Akismet, always on), an email to Jesse.
// site-src/forms.js sends the form in place and shows the thank-you with the email typed; without scripts, the form posts to
// a plain thank-you page.
const trap = `<p class="trap" aria-hidden="true"><label>Leave this empty <input name="bot-field" tabindex="-1" autocomplete="off"></label></p>`;
const notifyForm = `<form class="form" name="notify-me" method="POST" action="/wide-margin/notify-thanks/" data-netlify="true" netlify-honeypot="bot-field" data-thanks="Thank you. Check your email at {email} for a short confirmation. I will email you again when the app is released.">
  <input type="hidden" name="form-name" value="notify-me">
  ${trap}
  <p class="field"><label for="nm-email">Email</label>
    <input id="nm-email" name="email" type="email" autocomplete="email" required></p>
  <fieldset class="field">
    <legend>Which devices would you like to hear about?</legend>
    ${['Android', 'iPhone', 'E-ink tablet'].map(d => `<label class="check"><input type="checkbox" name="devices[]" value="${d}"> ${d}</label>`).join('\n    ')}
  </fieldset>
  <p><button class="button" type="submit">Notify me</button></p>
  <p class="note">I keep your email only to confirm your sign-up and to tell you when the app is available, and then I delete it. <a href="/privacy/#notify-me">Privacy</a></p>
  <p class="form-done" role="status" tabindex="-1" hidden></p>
</form>`;
pages['/wide-margin/'] = page({
  url: '/wide-margin/',
  title: 'Wide Margin: Day Planner | Fire & Seed',
  description: `Wide Margin keeps your day and your thoughts in one simple, visual place: calendar, to-dos, notebooks and bells. $${WM_PRICE} once. No subscription, no ads, no account.`,
  script: '/forms.js',
  schema: [
    { '@context': 'https://schema.org', '@graph': [ORG, {
      '@type': 'SoftwareApplication', '@id': `${ORIGIN}/wide-margin/#app`,
      name: 'Wide Margin: Day Planner', operatingSystem: 'Android', applicationCategory: 'LifestyleApplication',
      publisher: { '@id': `${ORIGIN}/#org` },
      offers: { '@type': 'Offer', price: WM_PRICE, priceCurrency: 'USD', seller: { '@id': `${ORIGIN}/#org` } },
    }] },
    { '@context': 'https://schema.org', '@type': 'FAQPage',
      mainEntity: WM_FAQ.map(([q, a]) => ({ '@type': 'Question', name: q, acceptedAnswer: { '@type': 'Answer', text: a } })) },
    crumbs(['Home', '/'], ['Shelves', '/shelves/'], ['Wide Margin', '/wide-margin/']),
  ],
  body: `
<article class="product app">
<header class="product-head">
  <h1>Wide Margin</h1>
  <p class="lede">A simple, visual day planner. Designed with ADHD in mind, for every kind of brain. Quick to learn and low pressure by design.</p>
  <p class="price-line">${esc(WM_PRICE_LINE)}</p>
  ${playBadge()}
  ${testerButton()}
</header>
<section class="band band-wide" aria-label="Screenshots">
  <div class="shots">${WM_SHOTS.map(([f, c], i) => `<figure class="shot">${f
    ? `<img src="${f}" width="540" height="960" alt="${esc(c)}" loading="lazy">`
    : `<span class="shot-slot">[Play screenshot ${i + 1}]</span>`}${c ? `<figcaption>${esc(c)}</figcaption>` : ''}</figure>`).join('')}</div>
</section>
<section class="band">
  ${seam(41)}
  <h2>Why I made it</h2>
  <p>ADHD has made time management, remembering to-dos and organizing practical things challenging for me. I could not find a planner that was simple, visual and affordable with no subscription. That is why I started Wide Margin. Over the past year, I have made many changes to get it right.</p>
</section>
<section class="band">
  ${seam(43)}
  <h2>What the price includes</h2>
  <p>Wide Margin costs $${WM_PRICE}, paid once, with no subscription fee. I will keep updating it so it continues to work well, and I hope to add helpful features based on feedback. The app includes a guide that answers the most common questions. If something is missing, please let me know.</p>
</section>
<section class="band" id="version-1">
  ${seam(45)}
  <h2>What is in version 1.0</h2>
  <ul class="parts">${WM_V1.map(([b, t]) => `<li><b>${esc(b)}</b> ${esc(t)}</li>`).join('')}</ul>
  <h2 class="sub">Not yet</h2>
  <ul class="plain">${WM_NOT_YET.map(t => `<li>${esc(t)}</li>`).join('')}</ul>
  <p>The Android version is in testing now. The public release is coming soon.</p>
</section>
<section class="band" id="faq">
  ${seam(47)}
  <h2>Questions</h2>
  ${WM_FAQ.map(([q, a]) => `<details><summary>${esc(q)}</summary><p>${esc(a)}</p></details>`).join('\n  ')}
</section>
<section class="band" id="notify">
  ${seam(49)}
  <h2>Notify me</h2>
  <p>Notify me when the app is released.</p>
  ${notifyForm}
</section>
<section class="band" id="help">
  ${seam(53)}
  <h2>Help</h2>
  <ul class="plain">
    <li>Email: <a href="mailto:${EMAIL}?subject=${encodeURIComponent('Wide Margin')}">${EMAIL}</a></li>
    <li><a href="/wide-margin/privacy/">Privacy policy</a></li>
    <li><a href="/terms/#app">Shop terms for the app</a></li>
  </ul>
</section>
<section class="band end">
  <p class="note">Wide Margin is a planner. It is not therapy, treatment or medical advice.</p>
  ${playBadge()}
  ${testerButton()}
</section>
</article>
`,
});

// ---------------------------------------------------------------- the visual timer (coming soon)
// Same shape as the Wide Margin page. The one action is the tester sign-up (Dec 27 2026); no Notify me yet (no Brevo list).
// The notify-timer form and its email are ready in netlify/functions/submission-created.mjs for when the list exists.
// Words: from the APPS project (Dec 23 2026), approved by Jesse Dec 25 2026.
const VT_SOON = 'On Google Play and the App Store: coming soon.';
const VT_SHOTS = [   // real screens of the app, 540x960 WebP
  ['/assets/visual-timer/time-left.webp', 'Time left'], ['/assets/visual-timer/set.webp', 'Set a time'],
  ['/assets/visual-timer/saved.webp', 'Saved timers'], ['/assets/visual-timer/dark.webp', 'Dark page'],
];
const VT_V1 = [
  ['Time you can see.', 'A circle of color gets smaller as time passes. The minutes left are in the middle.'],
  ['Set it with one finger.', 'Turn the circle to the time you want, up to 2 hours, and let go. It starts on its own.'],
  ['Saved timers.', 'Keep the timers you use most, each with its own name, time and color. One tap starts it.'],
  ['End bell.', 'Choose the tone, how long it rings and how gently it fades in, or record your own sound. It rings even when your Android phone is on silent.'],
  ['Heads up sound.', 'If you want one, a sound plays 1, 2 or 5 minutes before the end.'],
  ['Outside the app.', 'See the time left in a notification or on your home screen.'],
];
const VT_FAQ = [
  ['Is it a subscription?', 'No. You pay once. There is no subscription and there are no ads.'],
  ['Do I need it if I have Wide Margin?', 'No. The Wide Margin planner has a visual timer in it, at no extra cost. This app is for people who want only a timer.'],
  ['When will it be out?', 'Soon. It is the first of my apps to go on sale. A sign-up to hear when it is ready is coming soon.'],
  ['Is it on iPhone?', 'It is being made ready for Android and iPhone.'],
  ['What leaves my phone?', 'There is no account, and the app does not send me anything. If you say a timer’s name out loud, the speech service on your phone may send the sound to its maker, often Google or Apple.', ['Read the', VT_PRIVACY, 'full privacy policy']],
  ['Is it therapy?', 'No. It is a timer. It is not therapy, treatment or medical advice.'],
];
pages[VT_URL] = page({
  url: VT_URL,
  title: `${VT_NAME} | Fire & Seed`,
  description: `A simple visual timer app that shows how much time is left at a glance. No subscription, no ads, no account. Coming soon to Google Play and the App Store.`,
  schema: [
    { '@context': 'https://schema.org', '@graph': [ORG, {
      '@type': 'SoftwareApplication', '@id': `${ORIGIN}${VT_URL}#app`,
      name: VT_NAME, operatingSystem: 'Android, iOS', applicationCategory: 'LifestyleApplication',
      publisher: { '@id': `${ORIGIN}/#org` },
    }] },
    { '@context': 'https://schema.org', '@type': 'FAQPage',
      mainEntity: VT_FAQ.map(([q, a, more]) => ({ '@type': 'Question', name: q, acceptedAnswer: { '@type': 'Answer', text: more ? `${a} ${more[0]} ${more[2]}.` : a } })) },
    crumbs(['Home', '/'], ['Shelves', '/shelves/'], [VT_SHORT, VT_URL]),
  ],
  body: `
<article class="product app">
<header class="product-head">
  <h1>${esc(VT_NAME)}</h1>
  <p class="lede">A simple way to see time. Built from ADHD principles, designed for everyone.</p>
  <p class="price-line">${esc(VT_SOON)}</p>
  ${testerButton(VT_TESTERS)}
</header>
<section class="band band-wide" aria-label="Screenshots">
  <div class="shots">${VT_SHOTS.map(([f, c]) => `<figure class="shot"><img src="${f}" width="540" height="960" alt="${esc(c)}" loading="lazy"><figcaption>${esc(c)}</figcaption></figure>`).join('')}</div>
</section>
<section class="band" id="version-1">
  ${seam(41)}
  <h2>What will be in version 1.0</h2>
  <ul class="parts">${VT_V1.map(([b, t]) => `<li><b>${esc(b)}</b> ${esc(t)}</li>`).join('')}</ul>
</section>
<section class="band" id="faq">
  ${seam(47)}
  <h2>Questions</h2>
  ${VT_FAQ.map(([q, a, more]) => `<details><summary>${esc(q)}</summary><p>${esc(a)}${more ? ` ${esc(more[0])} <a href="${more[1]}">${esc(more[2])}</a>.` : ''}</p></details>`).join('\n  ')}
</section>
<section class="band end">
  <p>Looking for a planner too? See <a href="/wide-margin/">Wide Margin</a>.</p>
  <p class="note">Questions: <a href="mailto:${EMAIL}?subject=${encodeURIComponent(VT_SHORT)}">${EMAIL}</a></p>
</section>
</article>
`,
});

// ---------------------------------------------------------------- the tester sign-up (Jesse, Dec 16 2026)
// Hidden from search: noindex, and left out of sitemap.xml and llms.txt. Android only, United States, 18 or older.
// Words: Jesse's Claude Chat summary (Dec 16 2026).
const opt = '<span class="opt">(optional)</span>';
const testerForm = `<form class="form" name="tester-sign-up" method="POST" action="/wide-margin/testers/thanks/" data-netlify="true" netlify-honeypot="bot-field" data-thanks="Thank you. Within a few days, I will email you at {email} with a link and a short guide to getting set up as a tester. The email will come from ${EMAIL}.">
  <input type="hidden" name="form-name" value="tester-sign-up">
  ${trap}
  <p class="field"><label for="t-name">Name</label>
    <input id="t-name" name="name" type="text" autocomplete="name" required></p>
  <p class="field"><label for="t-email">Email</label>
    <span class="hint" id="t-email-hint">Open the Play Store app and tap your picture at the top right. Use the email shown there.</span>
    <input id="t-email" name="email" type="email" autocomplete="email" aria-describedby="t-email-hint" required></p>
  <p class="field"><label for="t-heard">How did you hear about Wide Margin? ${opt}</label>
    <input id="t-heard" name="heard" type="text"></p>
  <fieldset class="field">
    <legend>Have planners, organizers or to-do apps been hard for you to use before? ${opt}</legend>
    <span class="row"><label class="check"><input type="radio" name="planners-hard" value="Yes"> Yes</label>
    <label class="check"><input type="radio" name="planners-hard" value="No"> No</label></span>
    <label class="sub-label" for="t-hard-why">If yes, what made them hard? ${opt}</label>
    <textarea id="t-hard-why" name="planners-hard-why" rows="3"></textarea>
  </fieldset>
  <fieldset class="field">
    <legend>What do you think you will use it for most? ${opt}</legend>
    <span class="hint">Choose all that apply.</span>
    ${['Calendar', 'To-dos', 'Notebooks', 'Bells', 'Catch thoughts'].map(u => `<label class="check"><input type="checkbox" name="uses[]" value="${u}"> ${u}</label>`).join('\n    ')}
  </fieldset>
  <p class="field"><label class="check"><input type="checkbox" name="age-18" value="Yes" required> I am 18 or older.</label></p>
  <p><button class="button" type="submit">Send</button></p>
  <p class="note">I use what you send only for the test, and I will delete it when the test ends. <a href="/privacy/#tester-sign-up">Privacy</a></p>
  <p class="form-done" role="status" tabindex="-1" hidden></p>
</form>`;
pages['/wide-margin/testers/'] = page({
  url: '/wide-margin/testers/',
  title: 'Sign up to become a Wide Margin tester | Fire & Seed',
  description: 'Test the Wide Margin planner app on your Android phone. Free for testers.',
  script: '/forms.js',
  body: `
<article class="product app testers">
<header class="product-head">
  <h1>Sign up to become a Wide Margin tester</h1>
  <p class="lede">Thank you for helping me test Wide Margin!</p>
  <p class="note fine">Wide Margin is a planner. It is not therapy, treatment or medical advice.</p>
</header>
<section class="band">
  <h2>Requirements</h2>
  <ul class="plain">
    <li>An Android phone with the Google Play Store and a Google account.</li>
    <li>Sign up as a tester on Google Play. I will send you a code, so the app is free.</li>
    <li>You must be 18 or older.</li>
    <li>The test is for my friends and family in the United States.</li>
  </ul>
</section>
<section class="band">
  <h2>Other important information</h2>
  <ul class="plain">
    <li>You do not need to pay for the app. I will send you a code.</li>
    <li>Please use the app as often as you can. Daily use is best, but there is no requirement and no pressure.</li>
    <li>Once you sign up, you stay a tester until the end of the testing period.</li>
    <li>Please send me feedback about bugs, glitches and ideas to make the app better. Use the speech bubble at the top of the app, or write me directly.</li>
    <li>Everything you add to the app, such as notes, to-dos and events, is private and stays on your phone, even during the test.</li>
  </ul>
</section>
<section class="band end" id="sign-up">
  ${seam(71)}
  ${testerForm}
</section>
</article>
`,
});
// Without scripts, the forms post to these plain pages (they cannot show the email typed).
pages['/wide-margin/testers/thanks/'] = page({
  url: '/wide-margin/testers/thanks/', title: 'Thank you | Fire & Seed', description: 'Thank you for signing up to test Wide Margin.',
  body: `
<section class="band first">
  <h1>Thank you</h1>
  <p>Within a few days, I will email you with a link and a short guide to getting set up as a tester. The email will come from ${EMAIL}.</p>
  <p><a href="/wide-margin/">Back to Wide Margin</a></p>
</section>
`,
});
pages['/wide-margin/notify-thanks/'] = page({
  url: '/wide-margin/notify-thanks/', title: 'Thank you | Fire & Seed', description: 'Thank you. You will hear when Wide Margin is released.',
  body: `
<section class="band first">
  <h1>Thank you</h1>
  <p>Check your email for a short confirmation. I will email you again when the app is released.</p>
  <p><a href="/wide-margin/">Back to Wide Margin</a></p>
</section>
`,
});

// ---------------------------------------------------------------- the Visual Timer tester sign-up (Jesse, Dec 27 2026)
// Same pattern as the Wide Margin one, for Android (Google Play closed test, paid app, so a code) and iPhone (TestFlight, free).
const timerTesterForm = `<form class="form" name="timer-tester-sign-up" method="POST" action="${VT_TESTERS}thanks/" data-netlify="true" netlify-honeypot="bot-field" data-thanks="Thank you. Within a few days, I will email you at {email} with a link and a short guide to getting set up as a tester. The email will come from ${EMAIL}.">
  <input type="hidden" name="form-name" value="timer-tester-sign-up">
  ${trap}
  <p class="field"><label for="v-name">Name</label>
    <input id="v-name" name="name" type="text" autocomplete="name" required></p>
  <fieldset class="field">
    <legend>Which phone do you have?</legend>
    <span class="row"><label class="check"><input type="radio" name="phone" value="Android" required> Android</label>
    <label class="check"><input type="radio" name="phone" value="iPhone"> iPhone</label></span>
  </fieldset>
  <p class="field"><label for="v-email">Email</label>
    <span class="hint" id="v-email-hint">On Android, open the Play Store app and tap your picture at the top right. Use the email shown there. On iPhone, any email you check is fine.</span>
    <input id="v-email" name="email" type="email" autocomplete="email" aria-describedby="v-email-hint" required></p>
  <p class="field"><label for="v-use">What do you think you will use it for most? ${opt}</label>
    <input id="v-use" name="use" type="text"></p>
  <p class="field"><label class="check"><input type="checkbox" name="age-18" value="Yes" required> I am 18 or older.</label></p>
  <p><button class="button" type="submit">Send</button></p>
  <p class="note">I use what you send only for the test, and I will delete it when the test ends. <a href="/privacy/#tester-sign-up">Privacy</a></p>
  <p class="form-done" role="status" tabindex="-1" hidden></p>
</form>`;
pages[VT_TESTERS] = page({
  url: VT_TESTERS,
  title: `Sign up to become a ${VT_SHORT} tester | Fire & Seed`,
  description: `Test the ${VT_SHORT} app on your Android phone or iPhone. Free for testers.`,
  script: '/forms.js',
  body: `
<article class="product app testers">
<header class="product-head">
  <h1>Sign up to become a ${VT_SHORT} tester</h1>
  <p class="lede">Thank you for helping me test ${VT_SHORT}!</p>
  <p class="note fine">${VT_SHORT} is a timer. It is not therapy, treatment or medical advice.</p>
</header>
<section class="band">
  <h2>Requirements</h2>
  <ul class="plain">
    <li>Android: a phone with the Google Play Store and a Google account.</li>
    <li>iPhone: Apple’s free TestFlight app. My email will have the link.</li>
    <li>You must be 18 or older.</li>
    <li>The test is for my friends and family in the United States.</li>
  </ul>
</section>
<section class="band">
  <h2>Other important information</h2>
  <ul class="plain">
    <li>You do not need to pay for the app. On Android, I will send you a code. On iPhone, the test is free.</li>
    <li>Please use the app as often as you can. Daily use is best, but there is no requirement and no pressure.</li>
    <li>Once you sign up, you stay a tester until the end of the testing period.</li>
    <li>Please email me about bugs, glitches and ideas to make the app better.</li>
    <li>There is no account, and the app does not send me anything. <a href="${VT_PRIVACY}">Read the full privacy policy</a>.</li>
  </ul>
</section>
<section class="band end" id="sign-up">
  ${seam(71)}
  ${timerTesterForm}
</section>
</article>
`,
});
pages[`${VT_TESTERS}thanks/`] = page({
  url: `${VT_TESTERS}thanks/`, title: 'Thank you | Fire & Seed', description: `Thank you for signing up to test ${VT_SHORT}.`,
  body: `
<section class="band first">
  <h1>Thank you</h1>
  <p>Within a few days, I will email you with a link and a short guide to getting set up as a tester. The email will come from ${EMAIL}.</p>
  <p><a href="${VT_URL}">Back to ${VT_SHORT}</a></p>
</section>
`,
});

// ---------------------------------------------------------------- site privacy: the two sign-up forms (Jesse, Dec 16 2026)
// The app's own privacy page (/wide-margin/privacy/) stays about the app and word for word with the apps repo copy.
const factRows = rows => `<table class="facts"><tbody>${rows.map(([k, v]) => `<tr><th scope="row">${esc(k)}</th><td>${v}</td></tr>`).join('')}</tbody></table>`;
pages['/privacy/'] = page({
  url: '/privacy/',
  title: 'Privacy | Fire & Seed',
  description: 'What Fire & Seed collects through its sign-up forms, why, where it goes and how long it is kept.',
  schema: [crumbs(['Home', '/'], ['Privacy', '/privacy/'])],
  body: `
<article class="policy-page">
<header class="policy-head"><h1>Privacy</h1>
  <p class="note">For the Wide Margin app itself, see the <a href="/wide-margin/privacy/">Wide Margin privacy policy</a>. For the timer, see the <a href="${VT_PRIVACY}">${VT_SHORT} privacy policy</a>.</p></header>
<section class="band policy" id="tester-sign-up">
  ${seam(73)}
  <h2>Tester sign-up</h2>
  ${factRows([
    ['What I collect', 'Your name, your email, and any answers you choose to give on the sign-up form.'],
    ['Why', 'To add you to the tester list for the app you chose, send you the link, a code if you need one and a short guide, and learn what testers need.'],
    ['Where it goes', 'The form is handled by Netlify, the company that hosts this site, and checked by Akismet, the spam filter Netlify uses. It is then sent to my email. Your email is added to the app’s tester list on Google Play, or in Apple’s TestFlight for iPhone.'],
    ['How long I keep it', 'Until the public release of the app you tested. Then I delete it. Google and Apple keep their own records under their privacy policies.'],
  ])}
  <p class="note">I do not sell or share it.</p>
  <p class="note">To have it deleted sooner, email <a href="mailto:${EMAIL}">${EMAIL}</a>.</p>
</section>
<section class="band policy" id="notify-me">
  ${seam(79)}
  <h2>Notify me</h2>
  ${factRows([
    ['What I collect', 'Your email and the devices you chose.'],
    ['Where it goes', 'The form is handled by Netlify and checked by Akismet. It is then sent to my email. It is also kept in Brevo, the email service I use, to send the confirmation and the release email.'],
    ['Why', 'To confirm your sign-up, and to tell you when the app you asked about is available.'],
    ['How long I keep it', 'Until I send the release email for that app. Then I delete it from Netlify, my email and Brevo.'],
  ])}
</section>
</article>
`,
});

// ---------------------------------------------------------------- shop terms (placeholders until Jesse writes them)
pages['/terms/'] = page({
  url: '/terms/',
  title: 'Shop terms | Fire & Seed',
  description: 'Shop terms for Fire & Seed: handmade items and the Wide Margin and Visual Timer apps.',
  schema: [crumbs(['Home', '/'], ['Shop terms', '/terms/'])],
  body: `
<article class="policy-page">
<header class="policy-head"><h1>Shop terms</h1></header>
<section class="band" id="handmade">
  ${seam(59)}
  <h2>Handmade items</h2>
  <ul class="plain">
    <li>Each item is made by hand. Some are custom, made to order. Some are already made.</li>
    <li>Shipping is included in the price. I ship as soon as I can, at most 3 business days after an item is made and paid for. I ship only within the United States.</li>
    <li>Questions about your order? Email me at <a href="mailto:${EMAIL}">${EMAIL}</a>. I try to answer quickly.</li>
    <li>No returns for a change of mind.</li>
    <li>If there is a problem with your item, email me. I will fix it or send a new one.</li>
  </ul>
</section>
<section class="band" id="app">
  ${seam(61)}
  <h2>Wide Margin app</h2>
  <ul class="plain">
    <li>Wide Margin costs $${WM_PRICE}, paid once on Google Play. The price is for version 1.</li>
    <li>I plan to keep improving the app. Updates come as time allows.</li>
    <li>Feedback is welcome. I fix problems when I can. There is no tech support.</li>
    <li>Refunds: In the first 48 hours, ask Google Play. After that, email me within 7 days of buying and I will refund the full price.</li>
    <li>Wide Margin is a planner. It is not therapy, treatment or medical advice.</li>
    <li>What the app does with your data: <a href="/wide-margin/privacy/">Wide Margin privacy policy</a>.</li>
  </ul>
</section>
<section class="band" id="visual-timer">
  ${seam(63)}
  <h2>${VT_SHORT} app</h2>
  <ul class="plain">
    <li>Refunds on Android: In the first 48 hours, ask Google Play. After that, email me within 7 days of buying and I will refund the full price.</li>
    <li>Refunds on iPhone: Apple handles all refunds. Ask at <a href="https://reportaproblem.apple.com">reportaproblem.apple.com</a>.</li>
    <li>What the app does with your data: <a href="${VT_PRIVACY}">${VT_SHORT} privacy policy</a>.</li>
  </ul>
</section>
<section class="band end">
  <p class="note">Questions: <a href="mailto:${EMAIL}">${EMAIL}</a></p>
</section>
</article>
`,
});

// ---------------------------------------------------------------- Wide Margin privacy policy
// The words live in content/wide-margin-privacy.md (headings, short lines and tables only).
// The same text is kept in the apps repo at plans/privacy-page.md; change both together.
function privacyBody(md) {
  const inline = t => esc(t).replace(/(https:\/\/[^\s<]+)/g, '<a href="$1">$1</a>')
    .replace(/([\w.+-]+@[\w-]+\.[\w.]+)/g, '<a href="mailto:$1">$1</a>')
    .replace(/\*\*([^*]+)\*\*/g, '<strong>$1</strong>');
  const cells = l => l.trim().replace(/^\||\|$/g, '').split('|').map(c => c.trim());
  const lines = md.split(/\r?\n/);
  let out = '', i = 0, open = false, n = 0;
  const close = () => { if (open) { out += '</section>\n'; open = false; } };
  while (i < lines.length) {
    const l = lines[i];
    if (/^# /.test(l)) { out += `<header class="policy-head"><h1>${inline(l.slice(2))}</h1>`; i++;
      while (i < lines.length && !/^(## |\|)/.test(lines[i])) { if (lines[i].trim()) out += `<p class="note">${inline(lines[i])}</p>`; i++; }
      out += '</header>\n';
      // a short policy with no section headings (MI Path, CEU Tracker): its table and lines share one section
      if (/^\|/.test(lines[i] || '')) { out += `<section class="band policy">\n${seam(43)}\n`; open = true; }
      continue; }
    if (/^## /.test(l)) { close(); const h = l.slice(3); n++;
      out += `<section class="band policy" id="${h.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '')}">\n${seam(37 + n * 6)}\n<h2>${inline(h)}</h2>\n`; open = true; i++; continue; }
    if (/^\|/.test(l)) {
      const head = cells(l); i += 2; const rows = [];
      while (i < lines.length && /^\|/.test(lines[i])) { rows.push(cells(lines[i])); i++; }
      if (head.every(c => !c)) {
        out += `<table class="facts"><tbody>${rows.map(r => `<tr><th scope="row">${inline(r[0])}</th><td>${inline(r[1] || '')}</td></tr>`).join('')}</tbody></table>\n`;
      } else {
        out += `<table class="grid"><thead><tr>${head.map(c => `<th scope="col">${inline(c)}</th>`).join('')}</tr></thead><tbody>${rows.map(r =>
          `<tr>${r.map((c, k) => k === 0 ? `<th scope="row">${inline(c)}</th>` : `<td data-label="${esc(head[k])}">${inline(c)}</td>`).join('')}</tr>`).join('')}</tbody></table>\n`;
      }
      continue; }
    if (l.trim()) out += `<p class="note">${inline(l)}</p>\n`;
    i++;
  }
  close();
  return out;
}

pages['/wide-margin/privacy/'] = page({
  url: '/wide-margin/privacy/',
  title: 'Wide Margin Privacy Policy | Fire & Seed',
  description: 'What the Wide Margin app uses, when, why, and what leaves your phone.',
  schema: [crumbs(['Home', '/'], ['Wide Margin', '/wide-margin/'], ['Wide Margin Privacy Policy', '/wide-margin/privacy/'])],
  body: `<article class="policy-page">\n${privacyBody(fs.readFileSync(path.join(ROOT, 'content', 'wide-margin-privacy.md'), 'utf8'))}</article>\n`,
});

// ---------------------------------------------------------------- Visual Timer privacy policy
// Words from the APPS project (handoff of Dec 26 2026), in content/visual-timer-privacy.md.
pages[VT_PRIVACY] = page({
  url: VT_PRIVACY,
  title: 'Visual Timer Privacy Policy | Fire & Seed',
  description: 'What the Visual Timer app uses, when, why, and what leaves your phone.',
  schema: [crumbs(['Home', '/'], [VT_SHORT, VT_URL], ['Visual Timer Privacy Policy', VT_PRIVACY])],
  body: `<article class="policy-page">\n${privacyBody(fs.readFileSync(path.join(ROOT, 'content', 'visual-timer-privacy.md'), 'utf8'))}</article>\n`,
});

// ---------------------------------------------------------------- MI Path and CEU Tracker privacy policies
// Jesse's words (Dec 29 2026), kept exactly, in content/. Not linked from other pages (he asked for nothing else to change).
for (const [url, file, name] of [
  ['/mi-path/privacy/', 'mi-path-privacy.md', 'MI Path Privacy Policy'],
  ['/ceu-tracker/privacy/', 'ceu-tracker-privacy.md', 'CEU & Supervision Tracker Privacy Policy'],
]) {
  const md = fs.readFileSync(path.join(ROOT, 'content', file), 'utf8');
  pages[url] = page({
    url,
    title: `${name} | Fire & Seed`,
    description: md.split(/\r?\n/).find(l => l.startsWith('Made by')),
    schema: [crumbs(['Home', '/'], [name, url])],
    body: `<article class="policy-page">\n${privacyBody(md)}</article>\n`,
  });
}

const notFound = page({
  url: '/404.html',
  title: 'Page not found | Fire & Seed',
  description: 'This page is not here.',
  body: `
<section class="band first">
  <h1>This page is not here</h1>
  <p><a href="/shelves/">See the shelves</a> or go <a href="/">home</a>.</p>
</section>
`,
});

// ---------------------------------------------------------------- AI search: plain summary at /llms.txt
const llms = `# Fire & Seed

> Fire & Seed (${ORIGIN}) is where ${MAKER}, a therapist and Brainspotting practitioner, shares the things he makes: the Wide Margin planner app and custom, hand-turned wooden Brainspotting pointers. Pointer orders are by email: ${EMAIL}.

## Brainspotting pointers
- Hand-turned one at a time on a lathe from solid hardwood by ${MAKER}.
- Woods: walnut, white walnut, oak, ash (domestic kit, $${KITS[0].price}); olive (exotic kit, $${KITS[1].price}). Other woods on request.
- Tips: interchangeable magnetized recycled glass tips in the buyer's chosen colors; small beads or stones on request.
- Kit: pointer, labeled leather storage bag, three glass tips, tip pouch, microfiber cloth, beeswax tin, care card.
- Telescoping: extends for sessions, closes smaller than a typical telescoping pointer, fits in a pocket.
- Shipping and tax included in the price. Pay by Venmo or PayPal; custom orders take half as a deposit.
- Jesse works with each buyer until they are happy with their pointer.

## Wide Margin
- An Android day planner app by Fire & Seed: calendar, to-dos, notebooks and bells in one simple, visual place. In testing now; public release coming soon.
- $${WM_PRICE}, paid once on Google Play. No subscription, no ads, no account. Data stays on the phone; the app sends only an update check.
- A planner, not therapy, treatment or a clinical tool.

## ${VT_NAME}
- A visual timer app for Android and iPhone by Fire & Seed: a circle of color shows how much time is left. Coming soon to Google Play and the App Store, the first of the apps to go on sale.
- Paid once. No subscription, no ads, no account.

## Pages
- [Shelves](${ORIGIN}/shelves/): everything Fire & Seed makes, one shelf at a time
- [Wide Margin](${ORIGIN}/wide-margin/): the app, its price and questions
- [${VT_SHORT}](${ORIGIN}${VT_URL}): the timer app, coming soon
- [Wide Margin privacy policy](${ORIGIN}/wide-margin/privacy/)
- [${VT_SHORT} privacy policy](${ORIGIN}${VT_PRIVACY})
- [Site privacy](${ORIGIN}/privacy/): what the site's sign-up forms collect
- [Brainspotting pointers](${ORIGIN}/brainspotting-pointers/): the pointer, options, prices and questions
- [About](${ORIGIN}/about/): the shop, the maker, and how to order
`;

// ---------------------------------------------------------------- write
fs.rmSync(DIST, { recursive: true, force: true });
fs.mkdirSync(DIST, { recursive: true });
fs.cpSync(SRC, DIST, { recursive: true });
fs.mkdirSync(path.join(DIST, 'assets', 'brand'), { recursive: true });
fs.writeFileSync(path.join(DIST, 'assets', 'brand', 'mark.svg'), mark.symbol());
for (const [url, html] of Object.entries(pages)) {
  const dir = path.join(DIST, url);
  fs.mkdirSync(dir, { recursive: true });
  fs.writeFileSync(path.join(dir, 'index.html'), html);
}
fs.writeFileSync(path.join(DIST, '404.html'), notFound);
fs.writeFileSync(path.join(DIST, 'llms.txt'), llms);
fs.writeFileSync(path.join(DIST, 'robots.txt'), `User-agent: *\nAllow: /\n\nSitemap: ${ORIGIN}/sitemap.xml\n`);
fs.writeFileSync(path.join(DIST, 'sitemap.xml'), `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${Object.keys(pages).filter(u => !NOINDEX.has(u)).map(u => `  <url><loc>${ORIGIN}${u}</loc></url>`).join('\n')}
</urlset>
`);
// Old addresses people may still have. brainspottingpointers.com is on Jesse's old flier.
fs.writeFileSync(path.join(DIST, '_redirects'), `# Netlify redirects
/pointers                      /brainspotting-pointers/  301
/brainspotting-pointer         /brainspotting-pointers/  301
/shop                          /brainspotting-pointers/  301
/things                        /shelves/                 301
/connect                       /about/                   301
/wide-margin/help              /wide-margin/#help        301
https://brainspottingpointers.com/*     ${ORIGIN}/brainspotting-pointers/  301!
https://www.brainspottingpointers.com/* ${ORIGIN}/brainspotting-pointers/  301!
https://www.fireandseed.com/*           ${ORIGIN}/:splat  301!
`);
console.log('Built', Object.keys(pages).length + 1, 'pages into dist/');
