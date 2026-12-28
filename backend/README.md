# Portfolio backend

Express API with PostgreSQL and Prisma, in plain JavaScript. It runs separately from the Next.js site.

## Start

1. Create a database named `portfolio` in PostgreSQL.
2. Copy `.env.example` to `.env` and fill in `DATABASE_URL`.
3. Run:

```
npm install
npm run db:generate
npm run db:deploy
npm run db:seed
npm run admin:create
npm run dev
```

`db:seed` puts the first content in an empty database. `admin:create` asks for the email and password of the dashboard login; run it again if you forget the password.

`http://localhost:4000/health` answers `"database": "connected"` when everything works.

## Commands

- `npm test`: all tests. The database tests need `TEST_DATABASE_URL`, and are skipped without it. They empty that database.
- `npm run db:migrate`: after changing `prisma/schema.prisma`, creates and applies a migration. Then run `npm run db:generate`.
- `npm run db:deploy`: applies existing migrations. Use this one in production.
- `npm run db:backup`: saves the whole database, images included, in `backups/`. `npm run db:restore -- backups/NAME.dump` puts it back and replaces what is there.
- `npm run db:studio`: look at the data in a browser.

## Structure

- `src/server.js` reads the settings and starts the app
- `src/create-app.js` the order of middleware and routes
- `src/config/` checks environment variables
- `src/middleware/` security, validation, errors
- `src/routes/` endpoints. Everything in `src/routes/admin/` needs a login
- `src/schemas/` what each request may contain
- `src/services/` login and images
- `src/lib/` database client, response shape, `AppError`
- `prisma/` schema and migrations

Keep `prisma`, `@prisma/client` and `@prisma/adapter-pg` on the same version.
