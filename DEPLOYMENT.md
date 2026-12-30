# Deployment on Vercel

The site runs as two Vercel projects from this one GitHub repository, with a Supabase PostgreSQL database.

| Address | Answered by |
|---|---|
| `/` | Next.js (project 2, repository root) |
| `/admin` | Next.js dashboard; the data behind it needs a login |
| `/api/...` | passed on by Next.js to Express (project 1, folder `backend`) |

Two projects, because the site reads its content from the API while it is being built: the API has to be
online first. Vercel provides HTTPS and restarts, so there is no Docker or Nginx to maintain.
Uploaded images are stored in the database. They survive every new deployment and are part of every backup.

## Settings

Never put these values in Git. Give each project only its own values, for the Production environment only.

| Project | Name | Value |
|---|---|---|
| 1 API | `SUPABASE_POSTGRES_URL`, `SUPABASE_POSTGRES_URL_NON_POOLING` | added by the Supabase integration, which adds more names that are not used |
| 1 API | `CORS_ORIGINS` | address of the site, for example `https://example.vercel.app`. Several: separate with commas |
| 1 API | `TRUST_PROXY` | `1` |
| 1 API | `PROXY_SECRET` | 64 random characters, see `.env.example` |
| 2 Site | `API_URL` | address of project 1, without `/` at the end |
| 2 Site | `PROXY_SECRET` | the same as in project 1 |
| 2 Site | `NEXT_PUBLIC_SITE_URL` | main address of the site, now `https://mdibrahim5.vercel.app` |

## First deployment

1. Put a strong password on the admin account (`/admin/settings`), and push the code to GitHub.
2. Vercel, Add New Project: import the repository with Root Directory `backend`. Add the settings of project 1.
3. In that project: Storage, create a Supabase database (region Singapore, Free), connected to Production only, with the
   Connection Name `SUPABASE`.
   Then deploy. Every deployment also applies new database migrations.
4. Copy the content of your computer to the live database, see "Move data" below.
5. Open `https://<project 1>/health`. It must say `"database":"connected"`.
6. Import the repository a second time with the root folder itself. Add the settings of project 2 and deploy.
7. Check that `CORS_ORIGINS` in project 1 is the real address of the site. After changing a setting, redeploy.
8. Go through the checklist.

### Move data

The first API build puts the starting content (`backend/prisma/seed.js`) in an empty database. It never changes a
database that already has a profile. The steps below are for the admin login, and for moving a whole local database.

In `backend`, create `.env.live` (Git ignores it) with the lines from Copy Snippet on the database page in Vercel. Then:

```
npm run db:backup
node --env-file=.env.live scripts/backup.js restore backups/NAME.dump
```

**Restoring replaces everything in the target database.** Afterwards redeploy the site, or save something in
`/admin`, so that visitors see the new content.

### Checklist

- All pages and images load, also on a phone
- `/admin` shows the login page in a private window; login, saving and uploading an image work
- A saved change appears on the site at once
- A test message from the contact form arrives in `/admin/messages`
- `https://<site>/api/admin/projects` answers 401 without a login

## Your own domain

Project 2, Settings, Domains: add the domain and copy the DNS records it shows to your domain seller. HTTPS starts
by itself. Then set `NEXT_PUBLIC_SITE_URL` in project 2, add the new address to `CORS_ORIGINS` in project 1, and
redeploy both.

## Maintenance

- **Update:** push to `main`. Both projects deploy by themselves. When a change needs a new API, push the API part first.
- **Undo a bad deployment:** Deployments, choose the last good one, Instant Rollback. The database is not rolled back.
- **Backup, once a month and before big changes:** `node --env-file=.env.live scripts/backup.js backup` in `backend`.
  Keep a copy outside this computer. The file contains messages from visitors and the password hash: keep it private.
  The free Supabase plan makes no backups for you.
- **Pausing:** Supabase pauses a free database after about 7 quiet days. Three visits a day to `/health` (`crons` in
  `backend/vercel.json`) keep it awake. If it is paused anyway, open the project in Supabase and choose Restore.
- **New table:** its migration also needs `ALTER TABLE "Name" ENABLE ROW LEVEL SECURITY;`, because Supabase has a
  public web API for all tables. A test checks this.
- **Test a backup:** restore it on your own computer with `npm run db:restore -- backups/NAME.dump`.
- **Problems:** open `/health` of project 1, then Logs of that project in Vercel.
- **Live admin login, new or forgotten:** double-click `live-admin.cmd`. It asks for Copy Snippet on the database page
  in Vercel, then for the email and a new password.
- **Packages, every few months:** `npm outdated` and `npm audit` here and in `backend`, then `npm test` in `backend`.
- **A leaked secret:** change `PROXY_SECRET` in both projects, or reset the database password in Supabase, and redeploy.
