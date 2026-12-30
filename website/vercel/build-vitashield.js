// Builds the standalone VitaShield site for sharing with the client (vercel/vitashield): the landing page with
// the same animations as the portfolio prototype (../proto/vitashield), plus its product and blog pages.
// Usage: node build-vitashield.js, then deploy from vercel/vitashield with `vercel deploy --prod --yes`.
const fs = require('fs');
const path = require('path');

const SRC = path.join(__dirname, '../proto/vitashield');
const OUT = path.join(__dirname, 'vitashield');

// Start clean, but keep .vercel so the folder stays linked to its Vercel project.
fs.mkdirSync(OUT, { recursive: true });
for (const f of fs.readdirSync(OUT)) if (f !== '.vercel') fs.rmSync(path.join(OUT, f), { recursive: true, force: true });
fs.cpSync(SRC, OUT, { recursive: true });

// The landing page is shared with the portfolio, so its menu links to its own sections there.
// On this site, point Product and Blog at the sub pages (services, ai-agents, blog, blog-post).
const file = path.join(OUT, 'index.html');
let html = fs.readFileSync(file, 'utf8');
[
  ['<title>VitaShield · Interactive landing page</title>', '<title>VitaShield</title>'],
  ['<a href="#trust">Decentralized Security Services', '<a href="services.html">Decentralized Security Services'],
  ['<a href="#who">AI Agent Control', '<a href="ai-agents.html">AI Agent Control'],
  ['<div><a class="item" href="#foot">Blog</a></div>', '<div><a class="item" href="blog.html">Blog</a></div>'],
].forEach(function (r) {
  if (!html.includes(r[0])) throw new Error('Landing page changed, cannot find: ' + r[0]);
  html = html.replace(r[0], r[1]);
});
fs.writeFileSync(file, html);
console.log('Built ' + OUT);
