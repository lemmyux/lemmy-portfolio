// Builds a standalone VitaShield landing page for sharing with the client (vercel/vitashield):
// the same coded page and animations as the portfolio prototype (../proto/vitashield), on its own.
// Usage: node build-vitashield.js, then deploy from vercel/vitashield with `vercel deploy --prod --yes`.
const fs = require('fs');
const path = require('path');

const SRC = path.join(__dirname, '../proto/vitashield');
const OUT = path.join(__dirname, 'vitashield');

// Start clean, but keep .vercel so the folder stays linked to its Vercel project.
fs.mkdirSync(OUT, { recursive: true });
for (const f of fs.readdirSync(OUT)) if (f !== '.vercel') fs.rmSync(path.join(OUT, f), { recursive: true, force: true });
fs.cpSync(SRC, OUT, { recursive: true });

const file = path.join(OUT, 'index.html');
const from = '<title>VitaShield · Interactive landing page</title>';
const html = fs.readFileSync(file, 'utf8');
if (!html.includes(from)) throw new Error('Landing page changed, cannot find its title');
fs.writeFileSync(file, html.replace(from, '<title>VitaShield</title>'));
console.log('Built ' + OUT);
