# Md Ibrahim: portfolio

Next.js (App Router, JavaScript only), Tailwind CSS and Framer Motion. The content comes from the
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

## Structure

- `src/app/(site)/` public pages
- `src/app/admin/` login and dashboard
- `src/components/ui/` buttons, cards, badges, form fields
- `src/components/layout/` header, footer, container, section
- `src/components/sections/` home page sections
- `src/components/admin/` dashboard parts
- `src/lib/content.js` reads all public content, cached until something is saved in `/admin`
- `src/lib/admin-resources.js` the fields of every dashboard form
- `DESIGN.md` design rules

## How the site and the API talk

The browser only calls `/api/...` on this site, and `next.config.mjs` passes that on to `API_URL`.
The login cookie is therefore a first-party cookie. The API checks it on every admin request; the
redirect to the login page is only for convenience.

To add a field: add it to `backend/prisma/schema.prisma`, `backend/src/schemas/content.js` and
`src/lib/admin-resources.js`, then show it in a section.
