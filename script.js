
(function(){
 const page=document.body.dataset.page||'home';
 const navItems=[['home','⌂','Home','index.html'],['research','⌕','Research','research.html'],['publications','▤','Publications','publications.html'],['experience','▣','Experience','experience.html'],['teaching','⌂','Teaching & Supervision','teaching.html'],['projects','⌁','Research Journey','projects.html'],['achievements','♙','Achievements','achievements.html'],['media','◉','Media & News','media.html'],['gallery','▧','Gallery','gallery.html'],['contact','✉','Contact','contact.html']];
 const sidebar=document.createElement('aside');sidebar.className='portfolio-sidebar';sidebar.id='portfolio-sidebar';
 sidebar.innerHTML=`<a class="sidebar-brand" href="index.html"><strong>NARMILAN</strong><strong>AMARASINGAM</strong><span>Associate Research Fellow</span></a><nav class="sidebar-nav">${navItems.map(([id,icon,label,url])=>`<a class="${page===id?'active':''}" href="${url}"><span class="nav-icon">${icon}</span><span>${label}</span></a>`).join('')}</nav><a class="sidebar-cv" href="assets/Narmilan_Amarasingam_CV.docx" download>⇩ &nbsp; Download CV</a><div class="sidebar-profiles"><h3>Research Profiles</h3><a href="https://scholar.google.com/citations?user=WVa3U6kAAAAJ&amp;hl=en" target="_blank" rel="noopener"><span class="profile-dot">G</span>Google Scholar</a><a href="https://orcid.org/0000-0001-7793-2680" target="_blank" rel="noopener"><span class="profile-dot">iD</span>ORCID</a><a href="https://www.scopus.com" target="_blank" rel="noopener"><span class="profile-dot">SC</span>Scopus</a><a href="https://www.researchgate.net/profile/Narmilan-Amarasingam" target="_blank" rel="noopener"><span class="profile-dot">Rᵍ</span>ResearchGate</a><a href="https://www.linkedin.com" target="_blank" rel="noopener"><span class="profile-dot">in</span>LinkedIn</a></div><div class="sidebar-footer">© <span class="side-year"></span> Narmilan Amarasingam<br>All Rights Reserved</div>`;
 document.body.prepend(sidebar);const toggle=document.createElement('button');toggle.className='sidebar-toggle';toggle.type='button';toggle.setAttribute('aria-label','Open navigation');toggle.textContent='☰';document.body.prepend(toggle);toggle.addEventListener('click',()=>sidebar.classList.toggle('open'));sidebar.querySelectorAll('a').forEach(a=>a.addEventListener('click',()=>sidebar.classList.remove('open')));document.querySelectorAll('.side-year').forEach(e=>e.textContent=new Date().getFullYear());
 const y=document.getElementById('year');if(y)y.textContent=new Date().getFullYear();
 const metrics=window.SITE_DATA?.metrics||{};document.querySelectorAll('[data-metric]').forEach(el=>{el.textContent=metrics[el.dataset.metric]??''});
 const observer=new IntersectionObserver(entries=>entries.forEach(entry=>{if(entry.isIntersecting){entry.target.classList.add('visible');observer.unobserve(entry.target)}}),{threshold:.12});document.querySelectorAll('.reveal').forEach(el=>observer.observe(el));
})();
function scholar(title){return 'https://scholar.google.com/scholar?q='+encodeURIComponent(title)}
function renderPublications(){const host=document.getElementById('publication-container');if(!host)return;const groups=[['q1','Peer-reviewed journals — Q1'],['nonq','Peer-reviewed journals — other rankings'],['books','Book chapters'],['proceedings','Full paper proceedings'],['extended','Extended abstract proceeding'],['abstracts','Abstract proceedings']];let active='all';const input=document.getElementById('pub-search');function draw(){const q=(input?.value||'').toLowerCase();host.innerHTML='';let count=0;groups.forEach(([key,label])=>{if(active!=='all'&&active!==key)return;const items=window.SITE_DATA[key]||[];const matches=items.filter(item=>item.join(' ').toLowerCase().includes(q));if(!matches.length)return;const h=document.createElement('h2');h.className='category-heading';h.textContent=label;host.appendChild(h);matches.forEach(item=>{const [year,title,authors,venue,url]=item;const article=document.createElement('article');article.className='publication';article.dataset.category=key;article.innerHTML=`<div class="pub-year">${year}</div><div><h3>${title}</h3><p class="authors">${authors}</p><p class="venue">${venue}</p><a class="pub-link" href="${url||scholar(title)}" target="_blank" rel="noopener">${url?'Open publication':'Find on Google Scholar'} <span aria-hidden="true">↗</span></a></div>`;host.appendChild(article);count++})});if(!count)host.innerHTML='<p>No publications match your search.</p>'}document.querySelectorAll('.filter').forEach(btn=>btn.addEventListener('click',()=>{document.querySelectorAll('.filter').forEach(b=>b.classList.remove('active'));btn.classList.add('active');active=btn.dataset.filter;draw()}));input?.addEventListener('input',draw);draw()}renderPublications();

(function initThemeModals(){
 const triggers=document.querySelectorAll('.theme-modal-trigger');
 if(!triggers.length)return;
 const themes={
  agriculture:{title:'Precision Agriculture',lead:'Using UAV and spectral intelligence to support healthier, more productive and resource-efficient crop systems.',items:[
   '<strong>Crop health:</strong> chlorophyll estimation, vegetation indices and stress monitoring from multispectral imagery.',
   '<strong>Disease and pest detection:</strong> AI-based identification of sugarcane white leaf disease and insect infestation.',
   '<strong>Water management:</strong> irrigation scheduling, crop-water requirement modelling and decision support.',
   '<strong>Methods:</strong> RGB, multispectral and hyperspectral sensing; machine learning; deep learning; field validation.'
  ]},
  biosecurity:{title:'Biosecurity & Invasive Species',lead:'Developing scalable remote-sensing workflows for early detection, surveillance and mapping of invasive plants in complex environments.',items:[
   '<strong>Target species:</strong> Bitou bush, mouse-ear hawkweed, African lovegrass, broad-leaved pepper, Pandanus and Tropical Soda Apple.',
   '<strong>Operational mapping:</strong> converting high-resolution drone imagery into practical weed distribution products.',
   '<strong>Sensor comparison:</strong> RGB, multispectral and hyperspectral data for species discrimination.',
   '<strong>AI workflows:</strong> supervised classification, semantic segmentation and expert-verified mapping.'
  ]},
  polar:{title:'Polar Ecosystems',lead:'Monitoring fragile Antarctic biological communities and the environmental processes that shape their distribution.',items:[
   '<strong>Vegetation communities:</strong> moss, lichen, cyanobacteria and mixed biological ground cover.',
   '<strong>Environmental drivers:</strong> snowmelt, soil moisture, terrain, temperature and hydrological variability.',
   '<strong>Scaling:</strong> connecting field observations, drone imagery and satellite Earth observation.',
   '<strong>Impact:</strong> repeatable monitoring frameworks for climate-sensitive polar terrestrial ecosystems.'
  ]},
  geoai:{title:'GeoAI, UAV & Remote Sensing',lead:'Building integrated geospatial AI systems that transform multisensor imagery into validated environmental information.',items:[
   '<strong>GeoAI:</strong> machine learning, U-Net-style deep learning, semantic segmentation and model evaluation.',
   '<strong>UAV operations:</strong> mission planning, RGB/multispectral/hyperspectral acquisition and photogrammetric processing.',
   '<strong>Data fusion:</strong> combining drone, satellite, terrain, hydrology and spectral information across scales.',
   '<strong>Outputs:</strong> prediction maps, fractional cover products, spatial validation and reproducible processing workflows.'
  ]}
 };
 const modal=document.createElement('div');modal.className='theme-modal';modal.setAttribute('role','dialog');modal.setAttribute('aria-modal','true');modal.setAttribute('aria-hidden','true');
 modal.innerHTML='<div class="theme-modal-panel"><button class="theme-modal-close" type="button" aria-label="Close">×</button><h2></h2><p class="modal-lead"></p><ul></ul></div>';
 document.body.appendChild(modal);
 const close=()=>{modal.classList.remove('open');modal.setAttribute('aria-hidden','true');document.body.style.overflow=''};
 triggers.forEach(btn=>btn.addEventListener('click',()=>{const d=themes[btn.dataset.theme];if(!d)return;modal.querySelector('h2').textContent=d.title;modal.querySelector('.modal-lead').textContent=d.lead;modal.querySelector('ul').innerHTML=d.items.map(x=>'<li>'+x+'</li>').join('');modal.classList.add('open');modal.setAttribute('aria-hidden','false');document.body.style.overflow='hidden';modal.querySelector('.theme-modal-close').focus()}));
 modal.querySelector('.theme-modal-close').addEventListener('click',close);modal.addEventListener('click',e=>{if(e.target===modal)close()});document.addEventListener('keydown',e=>{if(e.key==='Escape')close()});
})();
