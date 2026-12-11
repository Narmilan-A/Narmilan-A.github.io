// Refresh committed HTML after changing navigation or site-data.js.
// GitHub Pages serves these files directly; no build service is required.
import fs from 'node:fs';
import path from 'node:path';
import vm from 'node:vm';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const base = 'https://narmilan-a.github.io/';
const homeTitle = 'Narmilan Amarasingam | GeoAI & Remote Sensing Researcher';
const homeDescription = 'Dr Narmilan Amarasingam is a GeoAI and remote sensing researcher at the University of Wollongong, studying Antarctic vegetation, biosecurity and agriculture.';
const profiles = [
  ['UOW', 'UOW profile', 'https://scholars.uow.edu.au/narmilan-amarasingam'],
  ['G', 'Google Scholar', 'https://scholar.google.com/citations?user=WVa3U6kAAAAJ&hl=en'],
  ['iD', 'ORCID', 'https://orcid.org/0000-0001-7793-2680'],
  ['SC', 'Scopus', 'https://www.scopus.com/authid/detail.uri?authorId=57222900309'],
  ['Rᵍ', 'ResearchGate', 'https://www.researchgate.net/profile/Narmilan-Amarasingam'],
  ['in', 'LinkedIn', 'https://www.linkedin.com/in/narmilan-amarasingam-ab7086115']
];
const nav = [
  ['home', '⌂', 'Home', 'index.html'],
  ['research', '⌕', 'Research', 'research.html'],
  ['publications', '▤', 'Publications', 'publications.html'],
  ['experience', '▣', 'Experience', 'experience.html'],
  ['teaching', '⌂', 'Teaching & Supervision', 'teaching.html'],
  ['projects', '⌁', 'Research Journey', 'projects.html'],
  ['achievements', '♙', 'Achievements', 'achievements.html'],
  ['media', '◉', 'Media & News', 'media.html'],
  ['gallery', '▧', 'Gallery', 'gallery.html'],
  ['contact', '✉', 'Contact', 'contact.html']
];
const descriptions = {
  home: homeDescription,
  research: 'Explore Dr Narmilan Amarasingam’s research in GeoAI, UAV remote sensing, precision agriculture, biosecurity and Antarctic ecosystems.',
  publications: 'Publications by Dr Narmilan Amarasingam, including journal articles, book chapters and conference research on GeoAI and remote sensing.',
  experience: 'Research appointments, education and academic experience of Dr Narmilan Amarasingam, Associate Research Fellow at the University of Wollongong.',
  teaching: 'Teaching, student supervision and research training by Dr Narmilan Amarasingam in geospatial technologies, remote sensing and AI.',
  projects: 'Research projects and scientific journey of Dr Narmilan Amarasingam across agriculture, invasive-species mapping and Antarctic ecosystem monitoring.',
  achievements: 'Research awards, grants, professional service and achievements of Dr Narmilan Amarasingam.',
  gallery: 'Fieldwork and research photography from Dr Narmilan Amarasingam’s work in Antarctica, drone remote sensing and environmental monitoring.',
  contact: 'Contact Dr Narmilan Amarasingam at the University of Wollongong for research collaboration, supervision and GeoAI projects.'
};
const escape = value => String(value).replace(/[&<>"']/g, c => ({'&':'&amp;', '<':'&lt;', '>':'&gt;', '"':'&quot;', "'":'&#39;'}[c]));
const dataContext = { window: {} };
vm.runInNewContext(fs.readFileSync(path.join(root, 'site-data.js'), 'utf8'), dataContext);
const data = dataContext.window.SITE_DATA;
const marker = /<!-- static-navigation:start -->[\s\S]*?<!-- static-navigation:end -->\s*/;
const year = new Date().getUTCFullYear();

for (const filename of fs.readdirSync(root).filter(f => f.endsWith('.html'))) {
  const target = path.join(root, filename);
  let html = fs.readFileSync(target, 'utf8');
  if (!/<body[^>]*class="[^"]*portfolio-layout/.test(html)) continue;
  const page = html.match(/data-page="([^"]+)"/)?.[1];
  if (!page) continue;
  const navigation = `<!-- static-navigation:start -->
<aside class="portfolio-sidebar" id="portfolio-sidebar">
  <a class="sidebar-brand" href="/" aria-label="Narmilan Amarasingam — Home"><strong>NARMILAN</strong><strong>AMARASINGAM</strong><span>Associate Research Fellow</span></a>
  <nav class="sidebar-nav" aria-label="Main navigation">${nav.map(([id, icon, label, url]) => `<a${page === id ? ' class="active" aria-current="page"' : ''} href="${id === 'home' ? '/' : url}"><span class="nav-icon" aria-hidden="true">${icon}</span><span>${escape(label)}</span></a>`).join('')}</nav>
  <a class="sidebar-cv" href="assets/Narmilan_Amarasingam_CV.docx" download>⇩ &nbsp; Download CV</a>
  <div class="sidebar-profiles"><h3>Research Profiles</h3>${profiles.map(([icon, label, url]) => `<a href="${escape(url)}" target="_blank" rel="me noopener"><span class="profile-dot">${icon}</span>${label}</a>`).join('')}</div>
  <div class="sidebar-footer">© <span class="side-year">${year}</span> Narmilan Amarasingam<br>All Rights Reserved</div>
</aside>
<!-- static-navigation:end -->
`;
  html = html.replace(marker, '');
  html = html.replace(/(<a class="skip-link"[^>]*>[\s\S]*?<\/a>)/, '$1\n' + navigation);
  // All internal home links point to the canonical root URL.
  html = html.replace(/(<a\b[^>]*\bhref=")index\.html(")/g, '$1/$2');
  const item = nav.find(([, , , file]) => file === filename);
  if (item) {
    const canonical = base + (filename === 'index.html' ? '' : item[3]);
    html = html.replace(/\s*<link rel="canonical"[^>]*>/g, '');
    html = html.replace('</head>', `<link rel="canonical" href="${canonical}"></head>`);
    if (descriptions[page]) html = html.replace(/<meta name="description"[^>]*>/, `<meta name="description" content="${escape(descriptions[page])}">`);
  }
  // Keep basic metrics and the publication record readable before JS executes.
  html = html.replace(/(<(?:strong|span)[^>]*data-metric="([^"]+)"[^>]*>)[\s\S]*?(<\/(?:strong|span)>)/g,
    (match, open, key, close) => data.metrics[key] === undefined ? match : open + escape(data.metrics[key]) + close);
  if (page === 'publications') {
    const groups = [['q1','Peer-reviewed journals — Q1'],['nonq','Other journal articles'],['books','Book chapters'],['proceedings','Full paper proceedings'],['extended','Extended abstract proceeding'],['abstracts','Abstract proceedings'],['datasets','Research datasets'],['other','Reports, theses and other research outputs']];
    const publications = groups.map(([key, label]) => {
      const items = data[key] || [];
      if (!items.length) return '';
      return `<h2 class="category-heading">${escape(label)}</h2>` + items.map(([date,title,authors,venue,url]) => `<article class="publication" data-category="${key}"><div class="pub-year">${escape(date)}</div><div><h3>${escape(title)}</h3><p class="authors">${escape(authors)}</p><p class="venue">${escape(venue)}</p><a class="pub-link" href="${escape(url || 'https://scholar.google.com/scholar?q=' + encodeURIComponent(title))}" target="_blank" rel="noopener">${url ? 'Open publication' : 'Find on Google Scholar'} <span aria-hidden="true">↗</span></a></div></article>`).join('');
    }).join('');
    html = html.replace(/(<div id="publication-container" class="publication-list">)[\s\S]*?(<\/div>)(?=<\/div><\/section>)/, '$1' + publications + '$2');
  }
  if (filename === 'index.html') {
    const selectedDois = ['https://doi.org/10.1016/j.isprsjprs.2026.09.016', 'https://doi.org/10.1016/j.scitotenv.2026.181891', 'https://doi.org/10.1016/j.jag.2025.104577'];
    const selected = selectedDois.map(doi => {
      const item = data.q1.find(item => item[4] === doi);
      if (!item) throw new Error(`Missing selected publication: ${doi}`);
      const [year, title, , venue, url] = item;
      return `<article><p class="research-year">${escape(year)}</p><h3><a href="${escape(url)}" target="_blank" rel="noopener">${escape(title)}</a></h3><p>${escape(venue)}</p></article>`;
    }).join('');
    html = html.replace(/<!-- selected-research:start -->[\s\S]*?<!-- selected-research:end -->/, `<!-- selected-research:start --><div class="home-research-grid">${selected}</div><!-- selected-research:end -->`);
    const personId = base + '#person';
    const website = {
      '@context': 'https://schema.org', '@type': 'WebSite', '@id': base + '#website', url: base,
      name: 'Narmilan Amarasingam', alternateName: 'Dr Narmilan Amarasingam',
      description: homeDescription, inLanguage: 'en-AU', publisher: {'@id': personId}
    };
    const profile = {
      '@context': 'https://schema.org', '@type': 'ProfilePage', '@id': base + '#profile', url: base,
      name: homeTitle, description: homeDescription, inLanguage: 'en-AU',
      isPartOf: {'@id': base + '#website'}, dateModified: '2026-12-12T05:45:48+11:00',
      mainEntity: {
        '@type': 'Person', '@id': personId, name: 'Narmilan Amarasingam', honorificPrefix: 'Dr',
        givenName: 'Narmilan', familyName: 'Amarasingam', alternateName: ['Dr Narmilan Amarasingam', 'Amarasingam Narmilan'],
        description: homeDescription, mainEntityOfPage: {'@id': base + '#profile'},
        url: base, image: base + 'assets/narmilan-formal-headshot.jpg', jobTitle: 'Associate Research Fellow',
        affiliation: {'@type':'Organization', name:'University of Wollongong', url:'https://www.uow.edu.au/'},
        alumniOf: [
          {'@type': 'CollegeOrUniversity', name: 'Queensland University of Technology'},
          {'@type': 'CollegeOrUniversity', name: 'Eastern University, Sri Lanka'},
          {'@type': 'CollegeOrUniversity', name: 'University of Colombo'}
        ],
        knowsAbout: ['GeoAI', 'UAV remote sensing', 'Antarctic vegetation', 'Biosecurity', 'Precision agriculture'],
        sameAs: [...profiles.map(([, , url]) => url), 'https://arcsaef.com/profile/narmilan-amarasingam/']
      }
    };
    html = html.replace(/<title>[\s\S]*?<\/title>/, `<title>${escape(homeTitle)}</title>`);
    html = html.replace(/<script type="application\/ld\+json" id="(?:profile|website)-data">[\s\S]*?<\/script>/g, '');
    html = html.replace(/<meta (?:property="og:[^"]+"|name="twitter:[^"]+")[^>]*>/g, '');
    const social = [
      ['property', 'og:type', 'profile'], ['property', 'og:site_name', 'Narmilan Amarasingam'],
      ['property', 'og:title', homeTitle], ['property', 'og:description', homeDescription],
      ['property', 'og:url', base], ['property', 'og:locale', 'en_AU'],
      ['property', 'og:image', base + 'assets/narmilan-formal-headshot.jpg'],
      ['property', 'og:image:width', '1024'], ['property', 'og:image:height', '1024'],
      ['property', 'og:image:alt', 'Dr Narmilan Amarasingam, University of Wollongong'],
      ['property', 'profile:first_name', 'Narmilan'], ['property', 'profile:last_name', 'Amarasingam'],
      ['name', 'twitter:card', 'summary'], ['name', 'twitter:title', homeTitle],
      ['name', 'twitter:description', homeDescription], ['name', 'twitter:image', base + 'assets/narmilan-formal-headshot.jpg']
    ].map(([attribute, name, value]) => `<meta ${attribute}="${name}" content="${escape(value)}">`).join('');
    html = html.replace(/<meta property="profile:[^"]+"[^>]*>/g, '');
    html = html.replace('</head>', `${social}<script type="application/ld+json" id="website-data">${JSON.stringify(website)}</script><script type="application/ld+json" id="profile-data">${JSON.stringify(profile)}</script></head>`);
  }
  if (filename === 'contact.html') {
    html = html.replace(/<div class="profile-links">[\s\S]*?<\/div>/, `<div class="profile-links">${profiles.map(([, label, url]) => `<a href="${escape(url)}" target="_blank" rel="me noopener">${label} ↗</a>`).join('')}</div>`);
    html = html.replace(/<p class="muted">Replace these general links[\s\S]*?<\/p>/, '');
  }
  if (filename === 'UPDATE_GUIDE.html') {
    html = html.replace(/\s*<link rel="canonical"[^>]*>/g, '');
    html = html.replace(/<script type="application\/ld\+json" id="profile-data">[\s\S]*?<\/script>/g, '');
    if (!html.includes('name="robots"')) html = html.replace('</head>', '<meta name="robots" content="noindex,follow"></head>');
  }
  // Refresh this stylesheet after deployment even in an already-open browser.
  html = html.replace(/<link rel="icon"[^>]*>/g, '');
  html = html.replace('</head>', '<link rel="icon" href="favicon.ico" sizes="64x64"><link rel="icon" href="favicon.svg" type="image/svg+xml"></head>');
  html = html.replace(/href="styles\.css(?:\?[^"]*)?"/, 'href="styles.css?v=20261212-home-profile"');
  html = html.replace(/src="script\.js(?:\?[^"]*)?"/, 'src="script.js?v=20261211-scholar"');
  html = html.replace(/src="site-data\.js(?:\?[^"]*)?"/, 'src="site-data.js?v=20261211-scholar"');
  fs.writeFileSync(target, html);
}
// A text sitemap provides the same canonical page list in Google's simplest
// supported format. Derive it from the XML so the two cannot drift apart.
const sitemapXml = fs.readFileSync(path.join(root, 'sitemap.xml'), 'utf8');
const sitemapUrls = [...sitemapXml.matchAll(/<loc>([^<]+)<\/loc>/g)].map(match => match[1]);
if (!sitemapUrls.length || sitemapUrls.some(url => !url.startsWith(base))) {
  throw new Error('Sitemap must contain canonical URLs on this site.');
}
fs.writeFileSync(path.join(root, 'sitemap.txt'), sitemapUrls.join('\n') + '\n');
console.log('Refreshed static navigation, metadata, metrics, publication HTML and text sitemap.');
