# Test report before deployment

27 December 2026. Tested on a production build with a temporary copy of the database, in Chrome on Windows.

| Area | How it was tested | Result |
|---|---|---|
| Public pages | all pages in the sitemap, 404, robots, sitemap | pass |
| Links | internal links and anchors, project and GitHub links | pass |
| Admin login | right, wrong and 6th attempt, logout, expiry, private routes | pass |
| Add, edit, delete | all dashboard modules, with the change visible on the site (phase 6) | pass |
| Database | relations, protected images, migrations match the schema, restarts | pass |
| Validation and security | broken, oversized and disguised input, SQL text, foreign websites | pass |
| Contact form | stored in PostgreSQL, 5 messages per visitor in 15 minutes | pass |
| Responsive | 6 pages at 320, 375, 768 and 1024 px: no sideways scrolling, targets of 40 px or more | pass after a fix |
| Themes | light and dark home page | pass |
| SEO | title, description, canonical, share image, one h1 per page; Lighthouse 100 | pass |
| Accessibility | Lighthouse 100, home page 97 | pass, see below |
| Error handling | API and database switched off (phase 6) | pass |
| Backup | saved, emptied, restored: the same rows and images | pass |
| Secrets | code, Git history and browser files searched; `npm audit` 0 | pass |

API tests: 39 of 39. Lint and production build: no errors.

## Fixed

- Limits on logins and messages were counted in memory, which does not work on Vercel. They are now in the database.
- Vercel would not have recognised the API's server file.
- 4 warnings about vulnerable packages behind Prisma's command line tool.
- Project pages scrolled sideways by 7 px at 1024 px.
- The three.js scene was replaced by 3D cards made with CSS (28 December 2026). The library is gone.

## Known limits

- After the new design, Lighthouse for a simulated phone: performance 75 (was 65), accessibility 100, best practices 100,
  SEO 100, largest paint 2.2 s. The rest of the performance score is JavaScript for the animations.
- Not tested: real phones, Safari and Firefox, and a screen reader.
- Only testable after deployment: Vercel itself, HTTPS, Supabase, and visitor addresses behind Vercel.
