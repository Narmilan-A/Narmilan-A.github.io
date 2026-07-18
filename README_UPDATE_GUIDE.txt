NARMILAN AMARASINGAM — ACADEMIC WEBSITE

HOW TO UPDATE FREQUENTLY CHANGING INFORMATION
1. Open site-data.js in Notepad or VS Code.
2. At the top, edit values under "metrics": citations, h_index, i10_index, publication counts and last_updated.
3. To add a publication, copy one existing entry in the correct group and change year, title, authors, venue and URL.
4. Save the file and upload the updated site-data.js to your hosting service. No HTML editing is required for metrics or publications.

OTHER CONTENT
- experience.html: research, teaching and education.
- projects.html: thesis projects, supervision, skills, interests and certifications.
- achievements.html: awards, grants and university contributions.
- contact.html: contact details and profile links.

PUBLISHING
Upload all files and the assets folder together to GitHub Pages, Netlify, Cloudflare Pages or your normal web host. The starting page is index.html.

IMPORTANT
The public website currently includes the postal address and two phone numbers from the CV. Remove any details from contact.html that you do not want publicly visible.

GOOGLE SCHOLAR METRICS
----------------------
Google Scholar does not provide a stable public API for a static GitHub Pages website, and direct browser scraping is commonly blocked. Therefore the displayed citation, h-index and i10-index values remain in site-data.js for reliable manual updating. Do not place paid API keys in a public website repository. An automated solution would require a private backend or scheduled service.

Version 9: reduced portrait size, removed decorative portrait border, softened accent colours, and removed publication boxes/separators.
