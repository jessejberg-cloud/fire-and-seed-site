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
const PLAY_URL = '';   // the Play listing link, once the app is public. Empty: the badge shows as a placeholder.

const esc = s => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

// ---------------------------------------------------------------- the silver seam (gintsugi): a fine, uneven line
function seam(seed, w = 220) {
  let x = 0, d = 'M0,6', s = seed;
  const rnd = () => (s = (s * 9301 + 49297) % 233280) / 233280;
  while (x < w) { x += 14 + rnd() * 22; d += `L${Math.min(x, w).toFixed(1)},${(3 + rnd() * 6).toFixed(1)}`; }
  return `<svg class="seam" viewBox="0 0 ${w} 12" aria-hidden="true" focusable="false"><path d="${d}"/></svg>`;
}

// ---------------------------------------------------------------- page shell
// Brief (Dec 4 2026): four flat pages, Home · Story · Shelves · Connect. Story waits for Jesse's words.
const NAV = [['/shelves/', 'Shelves'], ['/connect/', 'Connect']];

function page({ url, title, description, body, schema = [], image = '/assets/og-image.jpg', script = '' }) {
  const here = href => url === href || (href === '/shelves/' && /^\/(wide-margin|brainspotting-pointers)\//.test(url));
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
<link rel="canonical" href="${ORIGIN}${url}">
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
<main id="main">
${body}
</main>
<footer class="foot">
  ${seam(7, 160)}
  <p><a href="/shelves/">Shelves</a> · <a href="/wide-margin/">Wide Margin</a> · <a href="/brainspotting-pointers/">Brainspotting pointers</a> · <a href="/connect/">Connect</a></p>
  <p><a href="/wide-margin/privacy/">Wide Margin privacy</a> · <a href="/terms/">Shop terms</a></p>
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
    'By Venmo or PayPal. For a custom order, half is paid as a deposit before I start, and the balance is paid when your pointer is finished. It ships the day after the balance is paid.'],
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
const SHELVES = [
  { id: 'apps', name: 'Apps', note: '[One line about this shelf. Jesse writes.]',
    items: [{ title: 'Wide Margin', foot: `$${WM_PRICE}`, href: '/wide-margin/', kind: 'phone', ink: 'sage' }] },
  { id: 'handmade', name: 'Handmade', note: '[One line about this shelf. Jesse writes.]',
    items: [{ title: 'Brainspotting pointers', foot: `From $${Math.min(...KITS.map(k => k.price))}`, href: '/brainspotting-pointers/', kind: 'pointer', ink: 'brown' }] },
  { id: 'prints', name: 'Prints', note: '[Posters and card decks come later. Jesse writes this line.]', items: [] },
];
// Each thing on a shelf is drawn as itself (Jesse, Dec 4 2026: "Other things go on shelves besides books"), cut as a
// block print: a few hand-placed shapes in ink, then the ink filter wobbles the edges and knocks paper grain out.
// Fills come from shelves.css (.o-body, .o-deep, .o-paper, .o-line, .o-red), so each shelf's ink is a token.
const P = pts => `M${pts.map(p => p.join(',')).join('L')}Z`;
const OBJECTS = {
  // Wide Margin: a phone standing on a small ledge, its screen a ruled page with a wide red margin line
  phone: { w: 130, h: 262, svg: () => {
    const lines = [52, 72, 92, 112, 132, 152, 172, 192].map((y, k) => {
      const end = [104, 98, 104, 90, 103, 100, 84, 102][k];
      return `<path class="o-line" d="${P([[48, y], [end, y - 1], [end, y + 2], [48, y + 3]])}"/>`;
    }).join('');
    return `<path class="o-deep" d="${P([[18, 262], [114, 262], [106, 244], [26, 246]])}"/>
<path class="o-body" d="${P([[14, 9], [62, 5], [116, 4], [119, 128], [121, 244], [64, 246], [10, 247], [12, 126]])}"/>
<path class="o-paper" d="${P([[24, 28], [108, 25], [110, 124], [111, 224], [22, 227], [23, 126]])}"/>
<path class="o-red" d="${P([[39, 27], [43, 27], [44, 226], [40, 226]])}"/>
${lines}
<path class="o-paper" d="${P([[50, 13], [82, 12], [82, 16], [50, 17]])}"/>`;
  } },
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
  return `<svg viewBox="0 0 ${o.w} ${o.h}" width="${Math.round(o.w * scale)}" height="${Math.round(o.h * scale)}" aria-hidden="true" focusable="false"><g filter="url(#ink-spine)">${o.svg()}</g></svg>`; };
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
</defs></svg>`;
const item = (it, i) => `<a class="item ink-${it.ink}" href="${it.href}" tabindex="-1" aria-hidden="true" style="--w:${OBJECTS[it.kind].w}px;--i:${i}">${objectSvg(it)}</a>`;
const tag = it => `<span class="tag" style="--w:${OBJECTS[it.kind].w}px"><a href="${it.href}">${esc(it.title)}</a><span class="tag-foot">${esc(it.foot)}</span></span>`;
const plank = '<span class="plank" aria-hidden="true"><span class="plank-ink"></span></span>';
const shelfBand = (s, n) => `
<section class="shelf-band band-${s.id}" id="${s.id}" aria-labelledby="${s.id}-name">
  <div class="shelf-inner">
    <h2 id="${s.id}-name">${esc(s.name)}</h2>
    <div class="shelf-row">${s.items.map(item).join('\n')}</div>
    ${plank}
    <p class="shelf-tags">${s.items.map(tag).join('')}</p>
    <p class="shelf-note">${esc(s.note)}</p>
  </div>
</section>`;
// the home page's preview: each shelf small, side by side, one link each
const shelfMini = s => `<a class="mini band-${s.id}" href="/shelves/#${s.id}">
  <span class="mini-row" aria-hidden="true">${s.items.map(it => `<span class="mini-item ink-${it.ink}">${objectSvg(it, 0.4)}</span>`).join('')}</span>
  ${plank}
  <span class="mini-name">${esc(s.name)}</span>
  <span class="mini-items">${s.items.length ? esc(s.items.map(i => i.title).join(', ')) : 'Coming later'}</span>
</a>`;

// ---------------------------------------------------------------- pages
const pages = {};

pages['/'] = page({
  url: '/',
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

<section class="band reveal">
  ${seam(3)}
  <h2>What this place is</h2>
  <p>I am Jesse. I am a therapist, and I turn wood. Fire &amp; Seed is where I share the things I make by hand.</p>
</section>

<section class="band band-wide reveal">
  ${seam(11)}
  <h2>The shelves</h2>
  ${INK_DEFS}
  <div class="minis">${SHELVES.map(shelfMini).join('\n')}</div>
</section>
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
  <img src="/assets/photos/pointer-tip.webp" width="420" height="420" alt="A blue recycled glass tip on the end of a Brainspotting pointer">
  <img src="/assets/photos/pointer-beads.webp" width="420" height="420" alt="A dark red hardwood pointer resting on a log, with glass beads in many colors around it">
  <img src="/assets/photos/pointer-kit.webp" width="420" height="420" alt="An olive wood pointer kit: leather bag, cloth, glass tips in a pouch and a beeswax tin">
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
    <li><b>It ships.</b> You pay the balance by Venmo or PayPal, and it ships the next day.</li>
  </ol>
</section>

<section class="band maker">
  ${seam(23)}
  <h2>Who makes them</h2>
  <div class="maker-row">
    <img src="/assets/photos/jesse.webp" width="450" height="345" alt="Jesse Jonesberg, smiling">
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

pages['/connect/'] = page({
  url: '/connect/',
  title: 'Connect | Fire & Seed',
  description: 'Email Jesse Jonesberg at Fire & Seed about a custom hand-turned Brainspotting pointer.',
  schema: [crumbs(['Home', '/'], ['Connect', '/connect/'])],
  body: `
<section class="band first">
  <h1>Connect</h1>
  <p>Orders and questions come to my email for now. I read every one.</p>
  <p><a class="button" href="${ORDER_MAILTO}">Email me</a></p>
  <p class="note"><a href="mailto:${EMAIL}">${EMAIL}</a></p>
</section>
`,
});

// ---------------------------------------------------------------- the shelves page
pages['/shelves/'] = page({
  url: '/shelves/',
  title: 'Shelves | Fire & Seed',
  description: 'Everything Fire & Seed makes, one shelf at a time: the Wide Margin app and hand-turned Brainspotting pointers.',
  script: '/shelves.js',
  schema: [crumbs(['Home', '/'], ['Shelves', '/shelves/'])],
  body: `
${INK_DEFS}
<h1 class="visually-hidden">Shelves</h1>
<div class="shelves">${SHELVES.map(shelfBand).join('\n')}
</div>
`,
});

// ---------------------------------------------------------------- Wide Margin (the app's product page)
// Brief (Dec 4 2026): headline about the problem, real screenshots, short origin story, $4.99 one time, short FAQ,
// Google Play badge top and bottom. Left out on purpose: animated hero, comparison tables, newsletter, video, reviews.
// Words in [brackets] are placeholders for Jesse. The FAQ answers are Claude's drafts of his facts, waiting for him.
const playBadge = where => PLAY_URL
  ? `<a class="play-badge" href="${PLAY_URL}"><img src="/assets/brand/google-play-badge.png" width="646" height="250" alt="Get it on Google Play"></a>`
  : `<span class="play-badge placeholder" data-where="${where}">[Google Play badge: the official badge, linked once the app is public]</span>`;
const WM_SHOTS = ['The dashboard', 'A notebook', 'Adding a to-do', 'A bell'];
const WM_FAQ = [
  ['Is it a subscription?', `No. Wide Margin costs $${WM_PRICE}, paid once on Google Play. There is no subscription and there are no ads.`],
  ['Is it on iPhone?', 'Not yet. Wide Margin is on Android only for now.'],
  ['What leaves my phone?', 'What you write, say and plan stays on your phone. The app sends only an update check. The privacy page lists every detail.'],
  ['Will it get updates?', 'Yes, as time allows. This is version 1. Updates are not promised.'],
  ['What does the price include?', 'Version 1 of Wide Margin, and its updates as time allows. No subscription, no ads, no account, no tech support.'],
  ['How do I get help?', `Email me at ${EMAIL}. Feedback is welcome, and I fix problems when I can. There is no tech support line.`],
  ['Where are the version notes?', 'Under Version notes on this page, and in the update notes on Google Play.'],
  ['Is it therapy?', 'No. Wide Margin is a planner. It is not therapy, treatment or medical advice.'],
  ['Can I get a refund?', `Google Play handles refunds in the first 48 hours. After that, email me at ${EMAIL}.`],
];
pages['/wide-margin/'] = page({
  url: '/wide-margin/',
  title: 'Wide Margin: Day Planner for Android | Fire & Seed',
  description: `Wide Margin keeps your day and your thoughts in one simple, visual place: calendar, notebook, bells and to-dos. $${WM_PRICE} once. No subscription, no ads, no account.`,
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
  <h1>[Headline about the problem. Jesse writes.]</h1>
  <p class="lede">[One or two lines on what Wide Margin is. Jesse writes.]</p>
  <p class="price-line"><b>$${WM_PRICE}</b>, once. No subscription. Android.</p>
  ${playBadge('top')}
</header>
<section class="band band-wide" aria-label="Screenshots">
  <div class="shots">${WM_SHOTS.map(s => `<figure class="shot"><span class="shot-slot">[Screenshot: ${esc(s.toLowerCase())}]</span><figcaption>${esc(s)}</figcaption></figure>`).join('')}</div>
</section>
<section class="band">
  ${seam(41)}
  <h2>Why I made it</h2>
  <p>[Origin story. Jesse writes. Facts to cover: I have ADHD, and time management, organizing and scheduling are hard for me. No affordable, simple, visual tool without a subscription worked for me, so I built one. A long build and many testers. This is version 1, made to help others in a similar situation.]</p>
</section>
<section class="band">
  ${seam(43)}
  <h2>Price</h2>
  <p class="big-price">$${WM_PRICE}, one time</p>
  <p>[What the price includes. Jesse writes. Facts: one-time price, version 1, updates as time allows, no lifetime support.]</p>
</section>
<section class="band" id="faq">
  ${seam(47)}
  <h2>Questions</h2>
  ${WM_FAQ.map(([q, a]) => `<details><summary>${esc(q)}</summary><p>${esc(a)}</p></details>`).join('\n  ')}
</section>
<section class="band" id="help">
  ${seam(53)}
  <h2>Help</h2>
  <ul class="plain">
    <li>Email: <a href="mailto:${EMAIL}?subject=${encodeURIComponent('Wide Margin')}">${EMAIL}</a></li>
    <li><a href="/wide-margin/privacy/">Privacy policy</a></li>
    <li><a href="/terms/#app">Shop terms for the app</a></li>
  </ul>
  <h2 class="sub">Version notes</h2>
  <p>[Version 1.0 notes. Jesse writes.]</p>
</section>
<section class="band end">
  <p class="note">Wide Margin is a planner. It is not therapy, treatment or medical advice.</p>
  ${playBadge('bottom')}
</section>
</article>
`,
});

// ---------------------------------------------------------------- shop terms (placeholders until Jesse writes them)
pages['/terms/'] = page({
  url: '/terms/',
  title: 'Shop terms | Fire & Seed',
  description: 'Shop terms for Fire & Seed: handmade items and the Wide Margin app.',
  schema: [crumbs(['Home', '/'], ['Shop terms', '/terms/'])],
  body: `
<article class="policy-page">
<header class="policy-head"><h1>Shop terms</h1></header>
<section class="band" id="handmade">
  ${seam(59)}
  <h2>Handmade items</h2>
  <p>[Draft for Jesse to review.]</p>
  <ul class="plain">
    <li>Each item is made by hand, to order.</li>
    <li>Shipping is included in the price. Items ship the day after payment is complete. [Where I ship and how long it takes. Jesse writes.]</li>
    <li>No returns for a change of mind.</li>
    <li>If there is a problem with your item, email me. I will fix it or send a new one.</li>
  </ul>
</section>
<section class="band" id="app">
  ${seam(61)}
  <h2>Wide Margin app</h2>
  <p>[Draft for Jesse to review.]</p>
  <ul class="plain">
    <li>Wide Margin costs $${WM_PRICE}, paid once on Google Play. The price is for version 1.</li>
    <li>Updates come as time allows. Updates are not promised.</li>
    <li>Feedback is welcome. I fix problems when I can. There is no tech support.</li>
    <li>Refunds: Google Play handles refunds in the first 48 hours. After that: [my refund policy. Jesse writes.]</li>
    <li>Wide Margin is a planner. It is not therapy, treatment or medical advice.</li>
    <li>What the app does with your data: <a href="/wide-margin/privacy/">Wide Margin privacy policy</a>.</li>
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
    .replace(/([\w.+-]+@[\w-]+\.[\w.]+)/g, '<a href="mailto:$1">$1</a>');
  const cells = l => l.trim().replace(/^\||\|$/g, '').split('|').map(c => c.trim());
  const lines = md.split(/\r?\n/);
  let out = '', i = 0, open = false, n = 0;
  const close = () => { if (open) { out += '</section>\n'; open = false; } };
  while (i < lines.length) {
    const l = lines[i];
    if (/^# /.test(l)) { out += `<header class="policy-head"><h1>${inline(l.slice(2))}</h1>`; i++;
      while (i < lines.length && !/^## /.test(lines[i])) { if (lines[i].trim()) out += `<p class="note">${inline(lines[i])}</p>`; i++; }
      out += '</header>\n'; continue; }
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
- An Android day planner app by Fire & Seed: calendar, notebook, bells and to-dos in one simple, visual place.
- $${WM_PRICE}, paid once on Google Play. No subscription, no ads, no account. Data stays on the phone; the app sends only an update check.
- A planner, not therapy, treatment or a clinical tool.
## Pages
- [Shelves](${ORIGIN}/shelves/): everything Fire & Seed makes, one shelf at a time
- [Wide Margin](${ORIGIN}/wide-margin/): the app, its price and questions
- [Wide Margin privacy policy](${ORIGIN}/wide-margin/privacy/)
- [Brainspotting pointers](${ORIGIN}/brainspotting-pointers/): the pointer, options, prices and questions
- [Connect](${ORIGIN}/connect/): how to order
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
${Object.keys(pages).map(u => `  <url><loc>${ORIGIN}${u}</loc></url>`).join('\n')}
</urlset>
`);
// Old addresses people may still have. brainspottingpointers.com is on Jesse's old flier.
fs.writeFileSync(path.join(DIST, '_redirects'), `# Netlify redirects
/pointers                      /brainspotting-pointers/  301
/brainspotting-pointer         /brainspotting-pointers/  301
/shop                          /brainspotting-pointers/  301
/things                        /shelves/                 301
/wide-margin/help              /wide-margin/#help        301
https://brainspottingpointers.com/*     ${ORIGIN}/brainspotting-pointers/  301!
https://www.brainspottingpointers.com/* ${ORIGIN}/brainspotting-pointers/  301!
https://www.fireandseed.com/*           ${ORIGIN}/:splat  301!
`);
console.log('Built', Object.keys(pages).length + 1, 'pages into dist/');
