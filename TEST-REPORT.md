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
- The 3D scene loads after the page, is prepared in the background, and gives way to the photo on devices that are too
  slow. Largest paint on a simulated slow phone: 7.3 s before, 2.4 s now.

## Known limits

- Lighthouse performance of the home page is 65 (phone) and 67 (desktop). The cause is the 3D scene: its test
  browser needs a long time to prepare it. In normal Chrome on an old Intel laptop it runs at about 53 frames per second.
- The 97 for accessibility comes from text that is measured before its scroll animation shows it.
- Not tested: real phones, Safari and Firefox, a screen reader, and the slow-device fallback on a real slow device.
- Only testable after deployment: Vercel itself, HTTPS, Neon, and visitor addresses behind Vercel.
