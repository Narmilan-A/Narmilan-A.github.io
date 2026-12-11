// Rebuild the shared parts of every page: <head> (title, description,
// canonical URL, social tags, structured data), the site header and footer,
// the generated publication list, the homepage selections and the metrics.
// Each page's own <main> content is kept exactly as written.
//
// Run after editing site-data.js, navigation, titles or descriptions:
//   node scripts/build-static.mjs
// GitHub Pages serves the committed HTML directly; no build service is used.
import fs from 'node:fs';
import path from 'node:path';
import vm from 'node:vm';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const base = 'https://narmilan-a.github.io/';
// Date shown in the footer and used as the profile's dateModified.
const siteUpdated = { iso: '2026-12-12', text: '12 December 2026', stamp: '2026-12-12T06:10:00+11:00' };
const assetVersion = '20261212-academic';
const cvFile = 'assets/Narmilan_Amarasingam_CV.pdf';
const socialImage = base + 'assets/narmilan-formal-headshot.jpg';

const person = {
  name: 'Narmilan Amarasingam',
  fullName: 'Dr Narmilan Amarasingam',
  role: 'Associate Research Fellow',
  centre: 'Securing Antarctica’s Environmental Future (SAEF)',
  university: 'University of Wollongong',
  email: 'narmilan@uow.edu.au'
};

const profiles = [
  ['Google Scholar', 'https://scholar.google.com/citations?user=WVa3U6kAAAAJ&hl=en', 'Citations and publications'],
  ['ORCID', 'https://orcid.org/0000-0001-7793-2680', '0000-0001-7793-2680'],
  ['Scopus', 'https://www.scopus.com/authid/detail.uri?authorId=57222900309', 'Author ID 57222900309'],
  ['UOW Scholars', 'https://scholars.uow.edu.au/narmilan-amarasingam', 'University of Wollongong profile'],
  ['ResearchGate', 'https://www.researchgate.net/profile/Narmilan-Amarasingam', 'Research network'],
  ['LinkedIn', 'https://www.linkedin.com/in/narmilan-amarasingam-ab7086115', 'Professional profile']
];
const saefProfile = 'https://arcsaef.com/profile/narmilan-amarasingam/';

const homeTitle = 'Narmilan Amarasingam | GeoAI & Remote Sensing Researcher';
const homeDescription = 'Dr Narmilan Amarasingam is a GeoAI and remote sensing researcher at the University of Wollongong, mapping agriculture, weeds, vegetation and Antarctic ecosystems.';

// Navigation order = page order. `nav` is the menu label.
const pages = [
  { id: 'home', file: 'index.html', nav: 'Home', title: homeTitle, description: homeDescription },
  { id: 'research', file: 'research.html', nav: 'Research', title: 'Research | Dr Narmilan Amarasingam',
    description: 'Dr Narmilan Amarasingam’s research uses drones, satellites and GeoAI in precision agriculture, invasive-plant and landscape mapping, and Antarctic vegetation.' },
  { id: 'publications', file: 'publications.html', nav: 'Publications', title: 'Publications | Dr Narmilan Amarasingam',
    description: 'Publications by Dr Narmilan Amarasingam, including journal articles, book chapters, conference papers and research datasets on GeoAI and remote sensing.' },
  { id: 'experience', file: 'experience.html', nav: 'Experience', title: 'Experience | Dr Narmilan Amarasingam',
    description: 'Research appointments, education and academic experience of Dr Narmilan Amarasingam, Associate Research Fellow at the University of Wollongong.' },
  { id: 'teaching', file: 'teaching.html', nav: 'Teaching', title: 'Teaching & Supervision | Dr Narmilan Amarasingam',
    description: 'Teaching, student supervision and research training by Dr Narmilan Amarasingam in geospatial technologies, remote sensing and AI.' },
  { id: 'projects', file: 'projects.html', nav: 'Expertise', title: 'Expertise & Skills | Dr Narmilan Amarasingam',
    description: 'Technical expertise of Dr Narmilan Amarasingam in GeoAI, deep learning, UAV remote sensing, multisensor data fusion and ecohydrology.' },
  { id: 'achievements', file: 'achievements.html', nav: 'Achievements', title: 'Achievements | Dr Narmilan Amarasingam',
    description: 'Research awards, grants, certifications and academic service of Dr Narmilan Amarasingam.' },
  { id: 'media', file: 'media.html', nav: 'Media', title: 'Media & News | Dr Narmilan Amarasingam',
    description: 'Media coverage and research news featuring Dr Narmilan Amarasingam’s work on Antarctic ecosystems, drones, satellites and AI.' },
  { id: 'gallery', file: 'gallery.html', nav: 'Gallery', title: 'Gallery | Dr Narmilan Amarasingam',
    description: 'Fieldwork and research photography from Dr Narmilan Amarasingam’s work in Antarctica, drone remote sensing and environmental monitoring.' },
  { id: 'contact', file: 'contact.html', nav: 'Contact', title: 'Contact | Dr Narmilan Amarasingam',
    description: 'Contact Dr Narmilan Amarasingam at the University of Wollongong for research collaboration, supervision and GeoAI projects.' }
];
// Pages that share the design but are not part of the public, indexed site.
const extraPages = [
  { id: 'guide', file: 'UPDATE_GUIDE.html', title: 'Website Update Guide | Dr Narmilan Amarasingam', description: 'How to update this website.', noindex: true },
  // 404.html is served at any missing address, so its links must be root-absolute.
  { id: 'notfound', file: '404.html', title: 'Page not found | Dr Narmilan Amarasingam', description: 'Page not found.', noindex: true, absolute: true }
];

const escape = value => String(value).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const json = value => JSON.stringify(value).replace(/</g, '\\u003c');
const pageUrl = page => base + (page.file === 'index.html' ? '' : page.file);

const dataContext = { window: {} };
vm.runInNewContext(fs.readFileSync(path.join(root, 'site-data.js'), 'utf8'), dataContext);
const data = dataContext.window.SITE_DATA;

function header(page, prefix) {
  const link = p => p.file === 'index.html' ? (prefix || '/') : prefix + p.file;
  const items = pages.map(p => `<li><a href="${link(p)}"${p.id === page.id ? ' aria-current="page"' : ''}>${escape(p.nav)}</a></li>`).join('');
  return `<!-- site-header:start -->
<header class="site-header">
  <div class="container header-top">
    <a class="brand" href="${prefix || '/'}"><span class="brand-name">${escape(person.name)}</span><span class="brand-role">${escape(person.role)} · ${escape(person.university)}</span></a>
    <div class="header-actions">
      <a class="btn btn-outline btn-sm header-cv" href="${prefix}${cvFile}" download>Download CV</a>
      <button class="nav-toggle" type="button" aria-expanded="false" aria-controls="site-nav"><span class="nav-toggle-icon" aria-hidden="true"></span>Menu</button>
    </div>
  </div>
  <nav id="site-nav" class="site-nav" aria-label="Main navigation"><div class="container"><ul>${items}</ul></div></nav>
</header>
<!-- site-header:end -->`;
}

function footer(prefix) {
  const link = p => p.file === 'index.html' ? (prefix || '/') : prefix + p.file;
  return `<!-- site-footer:start -->
<footer class="site-footer">
  <div class="container footer-grid">
    <div>
      <p class="footer-name">${escape(person.fullName)}</p>
      <p>${escape(person.role)}<br>${escape(person.centre)}<br>${escape(person.university)}, New South Wales, Australia</p>
      <p><a href="mailto:${person.email}">${person.email}</a></p>
    </div>
    <nav class="footer-pages" aria-label="Footer"><h2>Pages</h2><ul>${pages.map(p => `<li><a href="${link(p)}">${escape(p.nav)}</a></li>`).join('')}</ul></nav>
    <div><h2>Research profiles</h2><ul>${profiles.map(([label, url]) => `<li><a href="${escape(url)}" rel="me noopener" target="_blank">${escape(label)}</a></li>`).join('')}<li><a href="${prefix}${cvFile}" download>Curriculum vitae</a></li></ul></div>
  </div>
  <div class="container footer-bottom"><p>© ${siteUpdated.iso.slice(0, 4)} ${escape(person.name)}</p><p>Last updated <time datetime="${siteUpdated.iso}">${siteUpdated.text}</time></p></div>
</footer>
<!-- site-footer:end -->`;
}

function personEntity() {
  return {
    '@type': 'Person', '@id': base + '#person', name: person.name, honorificPrefix: 'Dr',
    givenName: 'Narmilan', familyName: 'Amarasingam',
    alternateName: ['Dr Narmilan Amarasingam', 'Amarasingam Narmilan', 'N. Amarasingam', 'A. Narmilan'],
    description: homeDescription, url: base, email: 'mailto:' + person.email,
    image: { '@type': 'ImageObject', url: socialImage, width: 872, height: 872 },
    jobTitle: person.role,
    worksFor: { '@type': 'Organization', name: person.university, url: 'https://www.uow.edu.au/' },
    affiliation: [
      { '@type': 'Organization', name: person.university, url: 'https://www.uow.edu.au/' },
      { '@type': 'Organization', name: 'Securing Antarctica’s Environmental Future', url: 'https://arcsaef.com/' }
    ],
    alumniOf: [
      { '@type': 'CollegeOrUniversity', name: 'Queensland University of Technology' },
      { '@type': 'CollegeOrUniversity', name: 'Eastern University, Sri Lanka' },
      { '@type': 'CollegeOrUniversity', name: 'University of Colombo School of Computing' }
    ],
    knowsAbout: ['GeoAI', 'Remote sensing', 'UAV remote sensing', 'Deep learning', 'Antarctic vegetation', 'Biosecurity', 'Invasive species mapping', 'Precision agriculture'],
    sameAs: [...profiles.map(([, url]) => url), saefProfile]
  };
}

function head(page, prefix) {
  const canonical = page.noindex ? null : pageUrl(page);
  const tags = [
    '<meta charset="utf-8">',
    '<meta name="viewport" content="width=device-width,initial-scale=1">',
    `<title>${escape(page.title)}</title>`,
    `<meta name="description" content="${escape(page.description)}">`,
    page.noindex ? '<meta name="robots" content="noindex,follow">' : `<link rel="canonical" href="${canonical}">`,
    `<meta name="author" content="${escape(person.name)}">`,
    '<meta name="theme-color" content="#1d3a5f">',
    '<script>document.documentElement.classList.add("js")</script>',
    '<link rel="preconnect" href="https://fonts.googleapis.com">',
    '<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>',
    '<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600&family=Source+Serif+4:opsz,wght@8..60,600&display=swap">',
    `<link rel="stylesheet" href="${prefix}styles.css?v=${assetVersion}">`,
    `<link rel="icon" href="${prefix}favicon.ico" sizes="64x64">`,
    `<link rel="icon" href="${prefix}favicon.svg" type="image/svg+xml">`
  ];
  if (!page.noindex) {
    const social = [
      ['property', 'og:type', page.id === 'home' ? 'profile' : 'website'],
      ['property', 'og:site_name', person.fullName],
      ['property', 'og:title', page.title],
      ['property', 'og:description', page.description],
      ['property', 'og:url', canonical],
      ['property', 'og:locale', 'en_AU'],
      ['property', 'og:image', socialImage],
      ['property', 'og:image:width', '872'],
      ['property', 'og:image:height', '872'],
      ['property', 'og:image:alt', `${person.fullName}, ${person.university}`],
      ...(page.id === 'home' ? [['property', 'profile:first_name', 'Narmilan'], ['property', 'profile:last_name', 'Amarasingam']] : []),
      ['name', 'twitter:card', 'summary'],
      ['name', 'twitter:title', page.title],
      ['name', 'twitter:description', page.description],
      ['name', 'twitter:image', socialImage]
    ];
    tags.push(...social.map(([attr, name, value]) => `<meta ${attr}="${name}" content="${escape(value)}">`));
  }
  if (page.id === 'home') {
    const website = {
      '@context': 'https://schema.org', '@type': 'WebSite', '@id': base + '#website', url: base,
      name: person.name, alternateName: person.fullName, description: homeDescription,
      inLanguage: 'en-AU', publisher: { '@id': base + '#person' }
    };
    const profile = {
      '@context': 'https://schema.org', '@type': 'ProfilePage', '@id': base + '#profile', url: base,
      name: homeTitle, description: homeDescription, inLanguage: 'en-AU',
      isPartOf: { '@id': base + '#website' }, dateModified: siteUpdated.stamp,
      mainEntity: { ...personEntity(), mainEntityOfPage: { '@id': base + '#profile' } }
    };
    tags.push(`<script type="application/ld+json" id="website-data">${json(website)}</script>`);
    tags.push(`<script type="application/ld+json" id="profile-data">${json(profile)}</script>`);
  } else if (!page.noindex) {
    const crumbs = {
      '@context': 'https://schema.org', '@type': 'BreadcrumbList',
      itemListElement: [
        { '@type': 'ListItem', position: 1, name: person.name, item: base },
        { '@type': 'ListItem', position: 2, name: page.nav, item: canonical }
      ]
    };
    tags.push(`<script type="application/ld+json">${json(crumbs)}</script>`);
  }
  return `<head>\n${tags.join('\n')}\n</head>`;
}

// ---------- Generated content ----------
const authorPattern = /(Amarasingam,\s*N\.|Narmilan,\s*A\.)/g;
const highlightAuthor = authors => escape(authors).replace(authorPattern, '<strong>$1</strong>');

function linkFor(title, url) {
  if (!url) return { href: 'https://scholar.google.com/scholar?q=' + encodeURIComponent(title), label: 'Search Google Scholar ↗' };
  const doi = url.match(/^https?:\/\/(?:dx\.)?doi\.org\/(.+)$/i);
  return { href: url, label: doi ? 'doi:' + decodeURIComponent(doi[1]) : 'View publication ↗' };
}

const groups = [
  ['q1', 'Q1 journal articles'],
  ['nonq', 'Other journal articles'],
  ['books', 'Book chapters'],
  ['proceedings', 'Full-paper proceedings'],
  ['extended', 'Extended abstracts'],
  ['abstracts', 'Conference abstracts'],
  ['datasets', 'Research datasets'],
  ['other', 'Reports, theses and other outputs']
];

function publicationList() {
  return groups.map(([key, label]) => {
    const items = data[key] || [];
    if (!items.length) return '';
    const entries = items.map(([year, title, authors, venue, url]) => {
      const link = linkFor(title, url);
      return `<article class="pub"><div class="pub-year">${escape(year)}</div><div><h3><a href="${escape(link.href)}" target="_blank" rel="noopener">${escape(title)}</a></h3><p class="authors">${highlightAuthor(authors)}</p><p class="venue">${escape(venue)}</p><a class="pub-link" href="${escape(link.href)}" target="_blank" rel="noopener">${escape(link.label)}</a></div></article>`;
    }).join('');
    return `<section class="pub-group" id="${key}" data-category="${key}"><h2>${escape(label)} <span class="muted small">(${items.length})</span></h2>${entries}</section>`;
  }).join('');
}

function selectedResearch() {
  const selectedDois = ['https://doi.org/10.1016/j.isprsjprs.2026.09.016', 'https://doi.org/10.1016/j.scitotenv.2026.181891', 'https://doi.org/10.1016/j.jag.2025.104577'];
  return '<ol class="selected-pubs">' + selectedDois.map(doi => {
    const item = data.q1.find(entry => entry[4] === doi);
    if (!item) throw new Error(`Missing selected publication: ${doi}`);
    const [year, title, , venue, url] = item;
    return `<li><div class="pub-year">${escape(year)}</div><div><h3><a href="${escape(url)}" target="_blank" rel="noopener">${escape(title)}</a></h3><p>${escape(venue)}</p></div></li>`;
  }).join('') + '</ol>';
}

function replaceBlock(html, name, content, file) {
  const pattern = new RegExp(`<!-- ${name}:start -->[\\s\\S]*?<!-- ${name}:end -->`);
  if (!pattern.test(html)) throw new Error(`${file}: missing ${name} markers`);
  return html.replace(pattern, `<!-- ${name}:start -->${content}<!-- ${name}:end -->`);
}

// ---------- Rebuild each page ----------
for (const page of [...pages, ...extraPages]) {
  const target = path.join(root, page.file);
  const source = fs.readFileSync(target, 'utf8');
  const mainMatch = source.match(/<main\b[\s\S]*<\/main>/);
  if (!mainMatch) throw new Error(`${page.file}: no <main> element`);
  let main = mainMatch[0];
  const prefix = page.absolute ? '/' : '';

  const metric = key => /^\d{4,}$/.test(data.metrics[key]) ? Number(data.metrics[key]).toLocaleString('en-AU') : data.metrics[key];
  main = main.replace(/(<[^>]*\bdata-metric="([^"]+)"[^>]*>)[^<]*(<\/[a-z]+>)/g,
    (match, open, key, close) => data.metrics[key] === undefined ? match : open + escape(metric(key)) + close);
  if (page.id === 'publications') main = replaceBlock(main, 'publications', publicationList(), page.file);
  if (page.id === 'home') main = replaceBlock(main, 'selected-research', selectedResearch(), page.file);
  // Internal links to the homepage use the canonical root URL.
  main = main.replace(/(<a\b[^>]*\bhref=")index\.html(")/g, '$1/$2');

  const html = `<!doctype html>
<html lang="en-AU">
${head(page, prefix)}
<body data-page="${page.id}">
<a class="skip-link" href="#main">Skip to main content</a>
${header(page, prefix)}
${main}
${footer(prefix)}
<script src="${prefix}script.js?v=${assetVersion}" defer></script>
</body>
</html>
`;
  fs.writeFileSync(target, html);
}

// The text sitemap lists the same canonical URLs as sitemap.xml.
const sitemapXml = fs.readFileSync(path.join(root, 'sitemap.xml'), 'utf8');
const sitemapUrls = [...sitemapXml.matchAll(/<loc>([^<]+)<\/loc>/g)].map(match => match[1]);
const expected = pages.map(pageUrl);
if (sitemapUrls.length !== expected.length || expected.some(url => !sitemapUrls.includes(url))) {
  throw new Error('sitemap.xml must list exactly the canonical public pages: ' + expected.join(', '));
}
fs.writeFileSync(path.join(root, 'sitemap.txt'), sitemapUrls.join('\n') + '\n');
console.log(`Rebuilt ${pages.length + extraPages.length} pages and sitemap.txt.`);
