// Builds a standalone VitaShield site for sharing with the client (vercel/vitashield):
// the coded landing page (../proto/vitashield) with its menu linked to the other pages,
// and the other pages shown as their Figma designs (../img/work/vitashield/pages) under the same working menu.
// Usage: node build-vitashield.js
const fs = require('fs');
const path = require('path');

const SRC = path.join(__dirname, '..');
const OUT = path.join(__dirname, 'vitashield');

const pages = [
  { file: 'services', title: 'Decentralized Security Services', height: 4077 },
  { file: 'ai-agents', title: 'AI Agent Control', height: 3878 },
  { file: 'pricing', title: 'Pricing', height: 1800,
    spots: [[311, 219, 85, 22, 'services.html', 'Product 1'], [405, 219, 84, 22, 'ai-agents.html', 'Product 2']].map(s => s.map((v, i) => i < 4 ? v * 1.8 : v)) },
  { file: 'blog', title: 'Blog', height: 2375,
    spots: [[100, 649], [523, 649], [941, 649], [100, 1193], [523, 1193], [941, 1193]].map(([x, y]) => [x, y, 398, 498, 'blog-post.html', 'Read article']) },
  { file: 'blog-post', title: 'Web2 And Web3 Security Are Converging', height: 4742 },
];

// Start clean, but keep .vercel so the folder stays linked to its Vercel project.
fs.mkdirSync(OUT, { recursive: true });
for (const f of fs.readdirSync(OUT)) if (f !== '.vercel') fs.rmSync(path.join(OUT, f), { recursive: true, force: true });
fs.mkdirSync(path.join(OUT, 'pages'), { recursive: true });
fs.cpSync(path.join(SRC, 'proto/vitashield'), OUT, { recursive: true });

// Landing page: same page and animations as the portfolio prototype, with the menu pointing at the real pages.
let home = fs.readFileSync(path.join(OUT, 'index.html'), 'utf8');
const swaps = [
  ['<title>VitaShield · Interactive landing page</title>', '<title>VitaShield</title>'],
  ['<a href="#trust">Decentralized Security Services', '<a href="services.html">Decentralized Security Services'],
  ['<a href="#who">AI Agent Control', '<a href="ai-agents.html">AI Agent Control'],
  ['<a class="item" href="#trust">Pricing</a>', '<a class="item" href="pricing.html">Pricing</a>'],
  ['<a class="item" href="#foot">Blog</a>', '<a class="item" href="blog.html">Blog</a>'],
  ['<a href="#trust">Pricing</a><a href="#who">How it works</a>', '<a href="pricing.html">Pricing</a><a href="#who">How it works</a>'],
];
for (const [from, to] of swaps) {
  if (!home.includes(from)) throw new Error('Landing page changed, cannot find: ' + from);
  home = home.replace(from, to);
}
fs.writeFileSync(path.join(OUT, 'index.html'), home);

// Other pages: the design at 1440px, scaled like the landing page, with the coded menu laid invisibly over the
// design's own menu so hover, dropdowns and links work the same way.
const css = `
* { box-sizing: border-box; }
html, body { margin: 0; background: #000; }
body { overflow-x: hidden; color: #fff; font-family: "Inter", system-ui, sans-serif; -webkit-font-smoothing: antialiased; animation: in .5s ease-out; }
@keyframes in { from { opacity: 0; } }
a { color: inherit; text-decoration: none; }
button { font: inherit; color: inherit; }
.page { position: absolute; top: 0; left: 0; width: 1440px; transform-origin: 0 0; }
.shot { display: block; width: 1440px; height: auto; }
.nav { position: absolute; top: 0; left: 0; right: 0; height: 72px; z-index: 5; }
.logo { position: absolute; left: 100px; top: 16px; width: 140px; height: 40px; border-radius: 6px; }
.menu { position: absolute; left: 440px; top: 16px; display: flex; gap: 16px; font-size: 16px; font-weight: 500; }
.menu > div { position: relative; }
.menu .item { display: inline-flex; align-items: center; gap: 8px; height: 40px; padding: 0 12px; color: transparent; cursor: pointer; border-radius: 6px; transition: background-color .2s; background: none; border: 0; font-weight: 500; }
.menu .item:hover, .menu .open > .item { background: rgba(255,255,255,.08); }
.menu .chev { width: 16px; height: 16px; }
.drop { position: absolute; top: 48px; left: 0; min-width: 260px; padding: 8px; background: rgba(8,16,28,.92); border: 1px solid rgba(255,255,255,.1); border-radius: 10px; -webkit-backdrop-filter: blur(10px); backdrop-filter: blur(10px); opacity: 0; transform: translateY(-6px); pointer-events: none; transition: opacity .2s, transform .2s; }
.open > .drop { opacity: 1; transform: none; pointer-events: auto; }
.drop a { display: block; padding: 10px 12px; border-radius: 6px; font-size: 14px; color: #fff; }
.drop a small { display: block; margin-top: 2px; font-size: 12px; color: #7a7a7a; }
.drop a:hover { background: rgba(77,163,255,.12); }
.cta { position: absolute; left: 1179px; top: 16px; width: 150px; height: 40px; transition: box-shadow .2s; }
.cta:hover { box-shadow: 0 0 0 4px rgba(255,255,255,.12); }
.spot { position: absolute; border-radius: 4px; transition: box-shadow .2s, background-color .2s; }
.spot:hover { box-shadow: 0 0 0 2px rgba(77,163,255,.7); background: rgba(77,163,255,.06); }
`;

const menu = () => `<header class="nav">
    <a class="logo" href="index.html" aria-label="VitaShield home"></a>
    <nav class="menu" aria-label="Main">
      <div><a class="item" href="index.html">Home</a></div>
      <div class="dd"><button class="item" type="button" aria-expanded="false">Product <svg class="chev"></svg></button>
        <div class="drop"><a href="services.html">Decentralized Security Services<small>Automated auditing for smart contracts</small></a><a href="ai-agents.html">AI Agent Control<small>Real-time access control for AI operations</small></a></div></div>
      <div><a class="item" href="pricing.html">Pricing</a></div>
      <div class="dd"><button class="item" type="button" aria-expanded="false">Documentation <svg class="chev"></svg></button>
        <div class="drop"><a href="blog.html">Documentation<small>Guides and API reference</small></a><a href="blog.html">Roadmap<small>What we're building next</small></a></div></div>
      <div><a class="item" href="blog.html">Blog</a></div>
    </nav>
    <a class="cta" href="pricing.html" aria-label="Free tier signup"></a>
  </header>`;

const script = `<script>
(function () {
  var page = document.getElementById('page');
  function fit() {
    var w = document.documentElement.clientWidth, scale = Math.min(1, w / 1440);
    page.style.transform = 'scale(' + scale + ')';
    page.style.left = Math.max(0, (w - 1440) / 2) + 'px';
    document.body.style.height = Math.ceil(page.offsetHeight * scale) + 'px';
  }
  fit();
  addEventListener('resize', fit);
  document.querySelector('.shot').addEventListener('load', fit);
  document.querySelectorAll('.dd').forEach(function (dd) {
    var btn = dd.querySelector('button');
    function set(on) { dd.classList.toggle('open', on); btn.setAttribute('aria-expanded', on); }
    dd.addEventListener('mouseenter', function () { set(true); });
    dd.addEventListener('mouseleave', function () { set(false); });
    btn.addEventListener('click', function () { set(!dd.classList.contains('open')); });
  });
})();
</script>`;

for (const p of pages) {
  fs.copyFileSync(path.join(SRC, 'img/work/vitashield/pages', p.file + '.png'), path.join(OUT, 'pages', p.file + '.png'));
  const spots = (p.spots || []).map(([x, y, w, h, href, label]) =>
    `<a class="spot" href="${href}" aria-label="${label}" style="left:${x}px;top:${y}px;width:${w}px;height:${h}px"></a>`).join('\n  ');
  const html = `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>VitaShield · ${p.title}</title>
<link rel="preconnect" href="https://fonts.googleapis.com">
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500&display=swap">
<link rel="preload" as="image" href="pages/${p.file}.png">
<style>${css}</style>
</head>
<body>
<div class="page" id="page">
  <img class="shot" src="pages/${p.file}.png" alt="VitaShield ${p.title} page" width="1440" height="${p.height}">
  ${menu()}
  ${spots}
</div>
${script}
</body>
</html>
`;
  fs.writeFileSync(path.join(OUT, p.file + '.html'), html);
}
console.log('Built ' + OUT);
