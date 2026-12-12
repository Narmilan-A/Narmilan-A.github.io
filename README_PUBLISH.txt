VERSION 5 — Academic dashboard design

NARMILAN ACADEMIC WEBSITE — VERSION 3

QUICK PREVIEW
1. Open index.html in a web browser.
2. Navigate using the top menu.

PUBLISH USING GITHUB PAGES
1. Create or sign in to GitHub.
2. Create a public repository named: yourusername.github.io
3. Extract this ZIP.
4. Upload ALL files and folders inside narmilan_academic_website_v3 to the repository root.
5. Go to Settings > Pages.
6. Select Deploy from a branch, main, /root.
7. Wait 1–5 minutes, then visit https://yourusername.github.io

UPDATES
- Metrics and publications: site-data.js
- After changing site-data.js or navigation, run: node scripts/build-static.mjs
  This refreshes the committed navigation, metrics and publication HTML so they
  are readable without JavaScript. Navigation and page metadata are maintained
  in scripts/build-static.mjs. Commit the refreshed HTML with your source edits.
- Page text: relevant .html file
- Theme and layout: styles.css
- Photos: assets/gallery
- Detailed guide: UPDATE_GUIDE.html

BEFORE PUBLICATION
- Replace general Google Scholar, ORCID, Scopus, ResearchGate and LinkedIn links with exact profile URLs.
- Decide whether to keep the personal phone number.
- The home address has been omitted for privacy.
