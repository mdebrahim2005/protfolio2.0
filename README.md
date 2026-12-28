# Md Ibrahim: portfolio

Next.js (App Router, JavaScript only), Tailwind CSS, Framer Motion and three.js. The content comes from the
Express API in `backend/`, and is edited at `/admin`.

## Start

Start the backend first, see [backend/README.md](backend/README.md). The site cannot run or build without it.
Then, in a second terminal:

```
npm install
npm run dev
```

The site is at `http://localhost:3000`, the dashboard at `http://localhost:3000/admin`.
Copy `.env.example` to `.env.local` only if you need other settings.

`npm run lint` checks the code and `npm run build` makes the production build.

To put the site online, see [DEPLOYMENT.md](DEPLOYMENT.md).

## Structure

- `src/app/(site)/` public pages
- `src/app/admin/` login and dashboard
- `src/components/ui/` buttons, cards, badges, form fields
- `src/components/layout/` header, footer, container, section
- `src/components/story/` the 3D opening of the home page
- `src/components/sections/` the other home page sections
- `src/components/admin/` dashboard parts
- `src/lib/content.js` reads all public content, cached until something is saved in `/admin`
- `src/lib/admin-resources.js` the fields of every dashboard form
- `DESIGN.md` design rules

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
