// Après `vite build` : référencement Google.
// - une page HTML par adresse (dist/services/odoo/index.html…) avec son propre titre, description et URL canonique,
//   pour que Google voie chaque page distinctement dès le premier chargement ;
// - sitemap.xml et robots.txt.
// Les textes viennent de src/content/fr.js (langue par défaut du site).
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import fr from '../src/content/fr.js';

// JSON placé dans une balise <script> : « < » échappé, pour qu'aucun texte ne puisse fermer la balise.
const jsonLd = data => JSON.stringify(data).replace(/</g, '\\u003c');

const SITE = 'https://atlasneodig.com';
const DIST = 'dist';
const today = new Date().toISOString().slice(0, 10);
const template = readFileSync(join(DIST, 'index.html'), 'utf8');

const esc = s => s.replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
const cut = (s, n = 158) => (s.length <= n ? s : s.slice(0, s.lastIndexOf(' ', n - 1)) + '…');

const pages = [
  { path: '/', title: fr.meta.title, description: fr.home.lead, priority: '1.0' },
  { path: '/services', title: `${fr.servicesPage.title} — Atlas NéoDig`, description: fr.servicesPage.lead, priority: '0.9' },
  ...fr.services.map(s => ({ path: `/services/${s.slug}`, title: `${s.name} — Atlas NéoDig`, description: s.lead, priority: '0.9' })),
  { path: '/work', title: `${fr.work.title} — Atlas NéoDig`, description: fr.work.lead, priority: '0.7' },
  ...fr.work.cases.map(c => ({ path: `/work/${c.slug}`, title: `${c.name} — Atlas NéoDig`, description: c.summary, priority: '0.6' })),
  { path: '/approach', title: `${fr.approach.title} — Atlas NéoDig`, description: fr.approach.lead, priority: '0.7' },
  { path: '/company', title: `${fr.company.title} — Atlas NéoDig`, description: fr.company.story[0], priority: '0.7' },
  { path: '/confidentialite', title: `${fr.privacy.title} — Atlas NéoDig`, description: fr.privacy.lead, priority: '0.3' },
  { path: '/contact', title: `${fr.contact.title} — Atlas NéoDig`, description: fr.contact.lead, priority: '0.8' },
];

// Données structurées : l'entreprise et ses bureaux (affichage enrichi dans Google).
// alternateName : les orthographes que les gens tapent (sans accent, attaché…), pour que Google les relie au site.
const NAMES = ['Atlas Neodig', 'AtlasNeoDig', 'Atlas Neo Dig', 'Atlas NeoDig'];

// Nom du site affiché par Google au-dessus du résultat (au lieu de « atlasneodig.com »).
const website = {
  '@context': 'https://schema.org',
  '@type': 'WebSite',
  name: 'Atlas NéoDig',
  alternateName: NAMES,
  url: SITE + '/',
  inLanguage: ['fr', 'en', 'ar'],
};

const org = {
  '@context': 'https://schema.org',
  '@type': 'Organization',
  name: 'Atlas NéoDig',
  alternateName: NAMES,
  url: SITE + '/',
  logo: { '@type': 'ImageObject', url: SITE + '/icon-512.png', width: 512, height: 512 },
  email: 'atlasneodig@gmail.com',
  slogan: 'Votre partenaire digital.',
  description: fr.meta.description,
  areaServed: 'MA',
  address: fr.company.offices.map(([city]) => ({ '@type': 'PostalAddress', addressLocality: city, addressCountry: 'MA' })),
  knowsAbout: fr.services.map(s => s.name),
};

for (const p of pages) {
  const url = SITE + (p.path === '/' ? '/' : p.path);
  const title = esc(p.title);
  const desc = esc(cut(p.description));
  const head = [
    `<title>${title}</title>`,
    `<meta name="description" content="${desc}">`,
    `<link rel="canonical" href="${url}">`,
    `<meta name="robots" content="index, follow">`,
    `<meta property="og:type" content="website">`,
    `<meta property="og:site_name" content="Atlas NéoDig">`,
    `<meta property="og:locale" content="fr_MA">`,
    `<meta property="og:title" content="${title}">`,
    `<meta property="og:description" content="${desc}">`,
    `<meta property="og:url" content="${url}">`,
    `<meta property="og:image" content="${SITE}/icon-512.png">`,
    `<meta name="twitter:card" content="summary">`,
    p.path === '/' ? `<script type="application/ld+json">${jsonLd(website)}</script>` : '',
    p.path === '/' ? `<script type="application/ld+json">${jsonLd(org)}</script>` : '',
  ].filter(Boolean).join('\n  ');

  const html = template
    .replace(/<title>[\s\S]*?<\/title>/, '')
    .replace(/\s*<meta name="description"[^>]*>/, '')
    .replace('</head>', `  ${head}\n</head>`);

  const file = p.path === '/' ? join(DIST, 'index.html') : join(DIST, p.path, 'index.html');
  mkdirSync(dirname(file), { recursive: true });
  writeFileSync(file, html);
}

writeFileSync(join(DIST, 'sitemap.xml'), `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${pages.map(p => `  <url><loc>${SITE}${p.path === '/' ? '/' : p.path}</loc><lastmod>${today}</lastmod><priority>${p.priority}</priority></url>`).join('\n')}
</urlset>
`);

writeFileSync(join(DIST, 'robots.txt'), `User-agent: *
Allow: /
Disallow: /admin
Disallow: /api/

Sitemap: ${SITE}/sitemap.xml
`);

console.log(`SEO : ${pages.length} pages, sitemap.xml et robots.txt générés.`);
