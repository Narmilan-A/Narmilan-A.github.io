// Build the downloadable three-page CV, assets/Narmilan_Amarasingam_CV.pdf,
// with the key information from the website. Citation metrics, publication
// counts and the selected publications are read from site-data.js; the other
// entries are listed below and should be kept in step with experience.html,
// teaching.html and achievements.html. The full publication list stays on the
// website. Contact details are limited to public, professional ones.
//
// Run after updating the website content:
//   node scripts/build-cv.mjs
// Needs Microsoft Edge or Google Chrome (used headless to print the PDF).
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import vm from 'node:vm';
import { execFileSync } from 'node:child_process';
import { fileURLToPath, pathToFileURL } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const outFile = path.join(root, 'assets', 'Narmilan_Amarasingam_CV.pdf');
const targetPages = 3;

const sandbox = { window: {} };
vm.createContext(sandbox);
vm.runInContext(fs.readFileSync(path.join(root, 'site-data.js'), 'utf8'), sandbox);
const data = sandbox.window.SITE_DATA;
const m = data.metrics;
const num = v => Number(v).toLocaleString('en-AU');
const updated = new Date().toLocaleDateString('en-AU', { month: 'long', year: 'numeric' });

const escape = s => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
const isMe = name => /^(Amarasingam,\s*N\.|Narmilan,\s*A\.)$/.test(name.trim());

// ---------- Content (keep in step with the website pages) ----------
const contact = [
  ['narmilan@uow.edu.au', 'mailto:narmilan@uow.edu.au'],
  ['narmilan-a.github.io', 'https://narmilan-a.github.io/'],
  ['ORCID 0000-0001-7793-2680', 'https://orcid.org/0000-0001-7793-2680'],
  ['Google Scholar', 'https://scholar.google.com/citations?user=WVa3U6kAAAAJ&hl=en'],
  ['LinkedIn', 'https://www.linkedin.com/in/narmilan-amarasingam-ab7086115']
];

const profile = 'GeoAI and remote sensing researcher who develops methods that turn drone and satellite imagery into practical information for agriculture and environmental management — from crop health and weed mapping to forest, coastal and Antarctic vegetation monitoring. Works with growers, land managers, agencies, industry and research partners to deliver usable maps and monitoring tools.';

const areas = [
  ['Precision agriculture', 'Crop health and chlorophyll, disease and pest detection, irrigation and crop water management.'],
  ['Invasive plants and landscapes', 'Weed detection and mapping across grazing, coastal, alpine and forest landscapes.'],
  ['Antarctic vegetation and water', 'Moss and lichen mapping, snowmelt and water availability, cross-scale GeoAI.']
];

// [dates, role, organisation, summary]
const appointments = [
  ['Sep 2024 – Present', 'Associate Research Fellow', 'Securing Antarctica’s Environmental Future (SAEF), University of Wollongong',
    'Antarctic vegetation, water availability and snowmelt using field, UAV and satellite data with GeoAI models; PhD and undergraduate supervision.'],
  ['Mar 2026 – Present', 'Independent Contractor — Tropical Soda Apple Mapping', 'Cedar Systems',
    'UAV image processing, orthomosaics and quality-controlled geospatial datasets for weed detection and mapping.'],
  ['Apr 2022 – Present', 'Agro Data Scientist (contract, remote)', 'Anubrain Technology', ''],
  ['Nov 2024 – Dec 2026', 'Research Assistant — Mapping Invasive Plants Using Drone Imagery', 'Queensland University of Technology',
    'Multispectral UAV imagery, spectral analysis and deep learning to detect and map invasive plants.'],
  ['Sep 2023 – Jun 2025', 'Research Assistant — Drone Technology to Enhance Tropical Soda Apple Control', 'Charles Sturt University',
    'UAV and GeoAI workflows for Tropical Soda Apple, bitou bush and African lovegrass in land-management settings.'],
  ['Oct 2023 – Sep 2024', 'Research Assistant — Enhancing Antarctic Conservation with Remote Sensing and Machine Learning', 'SAEF, Queensland University of Technology',
    'Deep learning for Antarctic vegetation detection, health assessment and mapping.'],
  ['Apr 2022 – Jun 2024', 'Research Assistant — Weed Manager’s Guide to Remote Detection', 'Charles Sturt University',
    'National guide to remote sensing and AI-based weed detection for weed managers.'],
  ['Mar – Nov 2023', 'Research Assistant — AI Models to Detect Pandanus and Broad-Leaved Pepper', 'Queensland University of Technology, with Sunshine Coast Council',
    'Drone RGB and multispectral imagery and AI models to detect and map both species.']
];

const education = [
  ['2021 – 2024', 'PhD, Precision Agriculture and Remote Sensing', 'Queensland University of Technology, Australia',
    'Thesis: UAV-Based Remote Sensing and Artificial Intelligence in Precision Agriculture and Biosecurity.'],
  ['2016 – 2018', 'MSc in Agriculture, Agricultural Engineering', 'Eastern University, Sri Lanka',
    'Thesis: crop water requirement and irrigation scheduling for rice (FAO-CROPWAT), Batticaloa District.'],
  ['2012 – 2016', 'Bachelor of Information Technology, Software Engineering', 'University of Colombo School of Computing (external degree)', ''],
  ['2010 – 2015', 'BSc in Agriculture, Agricultural Engineering (First Class)', 'Eastern University, Sri Lanka', '']
];

const grants = [
  ['2026', 'SAEF Biddable Research Funds', 'Lead Investigator'],
  ['2026', 'SAEF Biddable Research Funds', 'Chief Investigator'],
  ['2026', 'UOW Early Career Research Grant', 'Lead Investigator'],
  ['2025', 'SAEF – Antarctic Science Platform Collaboration Grant', 'Lead Investigator'],
  ['2025', 'UOW Environmental Futures Small Items Grant', 'Co-investigator']
];

const awards = [
  ['2024', 'Vice-Chancellor’s Award for Research and Innovation Excellence', 'QUT'],
  ['2024', 'Faculty of Engineering High Achiever Award', 'QUT'],
  ['2022', 'Vice Chancellor’s Award for Early Career Researcher', 'South Eastern University of Sri Lanka'],
  ['2021', 'QUT / AHEAD World Bank Project Scholarship', 'PhD scholarship'],
  ['2016', 'Kannappar Namasivayam Memorial Award', 'best overall BSc Agriculture performance, Eastern University']
];

const teaching = [
  ['2025, 2026', 'Academic Supervisor — SCII399 Project Management (capstone)', 'University of Wollongong',
    '15-student third-year team project, Drone GeoAI for Antarctic Vegetation Mapping.'],
  ['Jul – Nov 2024', 'Sessional Academic — EGH455 Advanced Systems Design (UAV)', 'Queensland University of Technology',
    'UAV tutorials and laboratory sessions; advised about 60 undergraduate students.'],
  ['Nov 2017 – Jan 2025', 'Lecturer in Biosystems Technology', 'South Eastern University of Sri Lanka',
    'Hydrology and meteorology, irrigation, agricultural machinery and automation, ICT in biosystems; final-year project supervision.'],
  ['2016 – 2021', 'Visiting and temporary lecturing roles', 'South Eastern University of Sri Lanka; Eastern University, Sri Lanka',
    'Green technology, agricultural geography, engineering hydrology, irrigation and water management, and surveying.']
];

const phd = ['Using remote sensing and hydrological mapping to determine water availability for nonvascular plants', 'Visible Spectrum Remote Sensing for Antarctic Vegetation Ecology'];
const undergrad = '11 undergraduate research projects at the University of Wollongong, QUT and South Eastern University of Sri Lanka (2020 – present), including a 15-student capstone team on drone GeoAI for Antarctic vegetation mapping, and projects on drone spectral imaging, IoT irrigation and weather monitoring.';

// Selected publications across the three research areas (matched by title start).
const selected = [
  'A multi-sensor and multi-temporal GeoAI framework',
  'GeoAI for polar vegetation mapping',
  'Detection and mapping of Antarctic lichen',
  'Mapping of insect pest infestation',
  'Operational GeoAI framework for high-resolution mapping',
  'African Lovegrass Segmentation',
  'Integrating Artificial Intelligence and UAV-Acquired',
  'Bitou bush detection and mapping',
  'Autonomous Detection of Mouse-Ear Hawkweed',
  'Exploring unmanned aerial systems operations in wildfire',
  'Detection of White Leaf Disease in Sugarcane Crops Using UAV-Derived RGB',
  'Predicting Canopy Chlorophyll Content'
];

const skills = [
  ['GeoAI and machine learning', 'DeepLabv3+, U-Net-family, transformer segmentation, Random Forest, XGBoost, SVM; spatial cross-validation and uncertainty analysis.'],
  ['Remote sensing and UAV', 'RGB, multispectral, hyperspectral, thermal and satellite imagery; mission planning, RTK/GNSS, calibration, photogrammetry and orthomosaics.'],
  ['Data fusion and ecohydrology', 'Field–UAV–satellite integration, Sentinel-2 super-resolution, WRF-Hydro outputs, snowmelt and soil-moisture metrics, spatial statistics.'],
  ['Geospatial computing', 'Python, PyTorch, scikit-learn, RAPIDS, rasterio, GeoPandas, GDAL, QGIS and ArcGIS Pro.']
];

const certifications = 'CASA Remote Pilot Licence (multi-rotor up to 25 kg, 2022); NVIDIA Fundamentals of Deep Learning (2023); applied machine learning and deep learning for computer vision (EduxLabs, 2021); Drones for Agriculture (Wageningen University and edX, 2021).';
const memberships = 'IEEE; IEEE Geoscience and Remote Sensing Society; Ag Institute Australia; National Science Foundation of Sri Lanka.';
const service = 'ISO 9000 and 5S coordinator, curriculum and quality-assurance committees, student mentoring and industrial-training supervision (South Eastern University of Sri Lanka).';

// ---------- Helpers ----------
const row = (when, title, where, text) => `<div class="row"><div class="when">${escape(when)}</div><div><p class="t">${escape(title)}</p><p class="d">${where ? `<span class="w">${escape(where)}.</span> ` : ''}${escape(text)}</p></div></div>`;
const line = (when, title, where) => `<div class="row tight"><div class="when">${escape(when)}</div><div><span class="t">${escape(title)}</span>${where ? `<span class="w"> — ${escape(where)}</span>` : ''}</div></div>`;
const section = (title, body) => `<section><h2>${escape(title)}</h2>${body}</section>`;

// Keep authors up to and including this author (at least three), then "et al.".
function shortAuthors(authors) {
  const names = authors.replace(/,?\s*&\s*/g, ', ').match(/[^,]+,\s*(?:[A-Z][a-zA-Z]?\.\s*-?\s*)+/g) || [authors];
  const list = names.map(n => n.trim());
  const mine = list.findIndex(isMe);
  const keep = Math.max(3, mine + 1);
  const shown = list.slice(0, keep).map(n => isMe(n) ? `<strong>${escape(n)}</strong>` : escape(n));
  return list.length > keep ? shown.join(', ') + ' et al.' : shown.join(', ');
}

function selectedPublications() {
  const all = Object.keys(data).filter(k => Array.isArray(data[k])).flatMap(k => data[k]).filter(Array.isArray);
  return selected.map(start => {
    const pub = all.find(p => p[1].startsWith(start));
    if (!pub) throw new Error('Selected publication not found: ' + start);
    const [year, title, authors, venue, url] = pub;
    const doi = url && url.match(/^https?:\/\/(?:dx\.)?doi\.org\/(.+)$/i);
    const link = doi ? ` <a href="${escape(url)}">doi:${escape(decodeURIComponent(doi[1]))}</a>` : '';
    const shortVenue = venue.split(/,\s*(?:pp\.\s*)?\d|\.\s/)[0].replace(/\.$/, '');
    return `<li>${shortAuthors(authors)} (${escape(year)}). ${escape(title)}. <em>${escape(shortVenue)}</em>.${link}</li>`;
  }).join('');
}

const html = `<!DOCTYPE html>
<html lang="en-AU">
<head>
<meta charset="utf-8">
<title>Dr Narmilan Amarasingam — Curriculum vitae</title>
<meta name="author" content="Dr Narmilan Amarasingam">
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600&family=Source+Serif+4:opsz,wght@8..60,600&display=block">
<style>
@page { size: A4; margin: 13mm 15mm 14mm;
  @bottom-left { content: "Dr Narmilan Amarasingam · Curriculum vitae · ${updated}"; font: 7pt Inter, "Segoe UI", sans-serif; color: #6b7685; }
  @bottom-right { content: "Page " counter(page) " of " counter(pages); font: 7pt Inter, "Segoe UI", sans-serif; color: #6b7685; } }
* { box-sizing: border-box; }
html { -webkit-print-color-adjust: exact; print-color-adjust: exact; }
body { margin: 0; font: 9pt/1.42 Inter, "Segoe UI", Arial, sans-serif; color: #2a3340; }
a { color: #1d3a5f; text-decoration: none; }
p { margin: 0; }
header { display: grid; grid-template-columns: 1fr auto; gap: 4pt 16pt; align-items: end; padding-bottom: 8pt; border-bottom: 2pt solid #1d3a5f; }
h1 { margin: 0; font: 600 21pt/1.1 "Source Serif 4", Georgia, serif; color: #14202e; letter-spacing: -.01em; }
.role { margin-top: 3pt; font-size: 9.6pt; line-height: 1.35; color: #1d3a5f; font-weight: 500; }
.contact { margin: 0; padding: 0; list-style: none; text-align: right; font-size: 8pt; line-height: 1.5; color: #4a5565; }
.profile { margin-top: 8pt; font-size: 9pt; line-height: 1.5; }
.metrics { display: grid; grid-template-columns: repeat(5, 1fr); margin-top: 8pt; border: .75pt solid #d5dae1; border-radius: 4pt; }
.metrics div { padding: 4.5pt 8pt; }
.metrics div + div { border-left: .75pt solid #d5dae1; }
.metrics b { display: block; font: 600 13pt/1.1 "Source Serif 4", Georgia, serif; color: #1d3a5f; }
.metrics span { font-size: 7.4pt; color: #5b6676; }
.note { margin-top: 2.5pt; font-size: 7.3pt; color: #6b7685; }
section { margin-top: 10pt; }
h2 { margin: 0 0 4pt; padding-bottom: 2.5pt; border-bottom: .75pt solid #cdd3db; font: 600 11.5pt/1.2 "Source Serif 4", Georgia, serif; color: #1d3a5f; break-after: avoid; }
.areas { display: grid; grid-template-columns: repeat(3, 1fr); gap: 7pt; }
.areas div { padding: 5pt 7pt; border-top: 2pt solid #1d3a5f; background: #f4f6f9; }
.areas b { display: block; color: #14202e; font-weight: 600; }
.areas p { font-size: 8pt; line-height: 1.4; }
.row { display: grid; grid-template-columns: 30mm 1fr; gap: 0 8pt; padding: 3.4pt 0; border-bottom: .5pt solid #e3e6ea; break-inside: avoid; }
.row:last-child { border-bottom: 0; }
.row.tight { padding: 2.4pt 0; }
.when { font-size: 7.9pt; color: #5b6676; padding-top: .5pt; }
.t { font-weight: 600; color: #14202e; }
.w { color: #4a5565; }
.d { font-size: 8.7pt; }
.pair { display: grid; grid-template-columns: 1fr 1fr; gap: 0 16pt; }
.pair .row { grid-template-columns: 9mm 1fr; }
.sup ul { margin: 1pt 0 3pt; padding-left: 11pt; }
.sup p { font-size: 8.4pt; }
ol.pubs { margin: 0; padding-left: 15pt; }
ol.pubs li { margin: 0 0 3pt; padding-left: 1pt; font-size: 8.5pt; line-height: 1.4; break-inside: avoid; }
ol.pubs li::marker { color: #6b7685; font-size: 7.6pt; }
ol.pubs strong { color: #14202e; }
ol.pubs em { color: #4a5565; }
.skills .row { grid-template-columns: 38mm 1fr; }
.skill { font-weight: 600; color: #14202e; }
.inline p { padding: 3pt 0; border-bottom: .5pt solid #e3e6ea; font-size: 8.4pt; }
.inline p:last-child { border-bottom: 0; }
.inline b { color: #14202e; font-weight: 600; }
</style>
</head>
<body>
<header>
  <div>
    <h1>Dr Narmilan Amarasingam</h1>
    <p class="role">Associate Research Fellow, Securing Antarctica’s Environmental Future (SAEF)<br>University of Wollongong, NSW, Australia</p>
  </div>
  <ul class="contact">${contact.map(([t, h]) => `<li><a href="${escape(h)}">${escape(t)}</a></li>`).join('')}</ul>
</header>
<p class="profile">${escape(profile)}</p>
<div class="metrics">
  <div><b>${num(m.citations)}</b><span>Citations</span></div>
  <div><b>${escape(m.h_index)}</b><span>h-index</span></div>
  <div><b>${escape(m.i10_index)}</b><span>i10-index</span></div>
  <div><b>${escape(m.journal_papers)}</b><span>Journal articles</span></div>
  <div><b>${escape(m.q1)}</b><span>Q1 journal articles</span></div>
</div>
<p class="note">Google Scholar, ${escape(m.last_updated)}.</p>
${section('Research areas', `<div class="areas">${areas.map(([t, d]) => `<div><b>${escape(t)}</b><p>${escape(d)}</p></div>`).join('')}</div><p class="note">Across all three: drone (UAV) and satellite remote sensing, multispectral and hyperspectral imaging, machine and deep learning (GeoAI) and field validation.</p>`)}
${section('Research and industry appointments', appointments.map(a => row(...a)).join(''))}
${section('Education', education.map(a => row(...a)).join(''))}
<div class="pair">${section('Research grants', grants.map(a => line(...a)).join(''))}${section('Awards and scholarships', awards.map(a => line(...a)).join(''))}</div>
${section('Teaching', teaching.map(a => row(...a)).join(''))}
${section('Student supervision', `<div class="row sup"><div class="when">PhD · ongoing</div><div><p class="w">University of Wollongong</p><ul>${phd.map(t => `<li>${escape(t)}</li>`).join('')}</ul></div></div><div class="row sup"><div class="when">Undergraduate</div><div><p>${escape(undergrad)}</p></div></div>`)}
${section('Selected publications', `<p class="note" style="margin:0 0 4pt">${escape(m.journal_papers)} peer-reviewed journal articles (${escape(m.q1)} Q1), ${escape(m.book_chapters)} book chapters, ${escape(m.full_proceedings)} full-paper proceedings and ${escape(m.datasets)} research datasets. Full list: <a href="https://narmilan-a.github.io/publications.html">narmilan-a.github.io/publications.html</a></p><ol class="pubs">${selectedPublications()}</ol>`)}
${section('Technical skills', `<div class="skills">${skills.map(([t, d]) => `<div class="row"><div class="skill">${escape(t)}</div><div class="d">${escape(d)}</div></div>`).join('')}</div>`)}
${section('Certifications, memberships and service', `<div class="inline"><p><b>Certifications:</b> ${escape(certifications)}</p><p><b>Memberships:</b> ${escape(memberships)}</p><p><b>Service:</b> ${escape(service)}</p><p><b>Referees:</b> available on request.</p></div>`)}
</body>
</html>`;

// ---------- Print to PDF ----------
const work = fs.mkdtempSync(path.join(os.tmpdir(), 'narmilan-cv-'));
const htmlFile = path.join(work, 'cv.html');
fs.writeFileSync(htmlFile, html);
const browsers = [
  'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe',
  'C:/Program Files/Microsoft/Edge/Application/msedge.exe',
  'C:/Program Files/Google/Chrome/Application/chrome.exe',
  '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',
  '/usr/bin/google-chrome', '/usr/bin/chromium'
];
const browser = browsers.find(b => fs.existsSync(b));
if (!browser) throw new Error('No Edge or Chrome found to print the CV.');
fs.rmSync(outFile, { force: true });
execFileSync(browser, [
  '--headless=new', '--disable-gpu', '--no-first-run', '--no-default-browser-check',
  `--user-data-dir=${path.join(work, 'profile')}`,
  '--no-pdf-header-footer', '--virtual-time-budget=15000',
  `--print-to-pdf=${outFile}`, pathToFileURL(htmlFile).href
], { stdio: 'ignore', timeout: 120000 });
if (!fs.existsSync(outFile)) throw new Error('The browser did not write the PDF.');
if (process.argv.includes('--keep-html')) console.log('HTML: ' + htmlFile);
else fs.rmSync(work, { recursive: true, force: true });
const pages = (fs.readFileSync(outFile, 'latin1').match(/\/Type\s*\/Page(?!s)/g) || []).length;
console.log(`Wrote ${path.relative(root, outFile)} (${Math.round(fs.statSync(outFile).size / 1024)} KB, ${pages} pages).`);
if (pages !== targetPages) console.warn(`Warning: the CV is ${pages} pages; the target is ${targetPages}.`);
