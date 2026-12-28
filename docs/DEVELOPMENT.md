# Development notes

## How the site and the API talk

The browser only calls `/api/...` on this site, and `next.config.mjs` passes that on to `API_URL`.
The login cookie is therefore a first-party cookie. The API checks it on every admin request; the
redirect to the login page is only for convenience.

When the API is down, visitors keep seeing the last copy of the site (up to 30 days old). Only the
contact form and `/admin` stop working, and both say so.

On a server, set the same `PROXY_SECRET` here and in `backend/.env`. `src/proxy.js` then tells the API
who each visitor is; without it, the limits on logins and messages count all visitors together.

The "Book a meeting" link in the menu appears once a Google Calendar booking page is set in `/admin/settings`.

To add a field: add it to `backend/prisma/schema.prisma`, `backend/src/schemas/content.js` and
`src/lib/admin-resources.js`, then show it in a section.
