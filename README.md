# Md Ibrahim: portfolio

My portfolio website, with its own API, database and admin dashboard.
Every project, skill and text on the site comes from the database, and I change it from the dashboard.

### [See it live: mdibrahim5.vercel.app](https://mdibrahim5.vercel.app)

[![Home page of the portfolio](docs/images/home.jpg)](https://mdibrahim5.vercel.app)

## About me

I'm Md Ibrahim, an aspiring full-stack web developer in Bangladesh. The frontend is where I'm strongest, with
Next.js, React and Tailwind CSS. Now I'm working towards full-stack, with Node.js, Prisma and PostgreSQL.

[Portfolio](https://mdibrahim5.vercel.app) · [GitHub](https://github.com/mdebrahim2005) · [Facebook](https://www.facebook.com/id.ebrahim.58) · [Contact me](https://mdibrahim5.vercel.app/#contact)

## Built with

**Frontend**

![Next.js 16](https://img.shields.io/badge/Next.js%2016-000000?style=flat-square&logo=nextdotjs&logoColor=white)
![React 19](https://img.shields.io/badge/React%2019-20232A?style=flat-square&logo=react&logoColor=61DAFB)
![JavaScript](https://img.shields.io/badge/JavaScript-F7DF1E?style=flat-square&logo=javascript&logoColor=black)
![Tailwind CSS 4](https://img.shields.io/badge/Tailwind%20CSS%204-0F172A?style=flat-square&logo=tailwindcss&logoColor=38BDF8)
![Framer Motion](https://img.shields.io/badge/Framer%20Motion-0055FF?style=flat-square&logo=framer&logoColor=white)

**Backend, database and hosting**

![Node.js 24](https://img.shields.io/badge/Node.js%2024-339933?style=flat-square&logo=nodedotjs&logoColor=white)
![Express 5](https://img.shields.io/badge/Express%205-000000?style=flat-square&logo=express&logoColor=white)
![Prisma 7](https://img.shields.io/badge/Prisma%207-2D3748?style=flat-square&logo=prisma&logoColor=white)
![PostgreSQL](https://img.shields.io/badge/PostgreSQL-4169E1?style=flat-square&logo=postgresql&logoColor=white)
![Zod 4](https://img.shields.io/badge/Zod%204-3E67B1?style=flat-square&logo=zod&logoColor=white)
![Vercel](https://img.shields.io/badge/Vercel-000000?style=flat-square&logo=vercel&logoColor=white)

| Part | Technology | What it does here |
|---|---|---|
| Website | Next.js (App Router), React, JavaScript | Pages, routing, caching and image optimization |
| Design | Tailwind CSS, own design tokens | Dark and light theme, phone to desktop |
| Animation | Framer Motion, CSS 3D | Text animation, moving logos, 3D cards |
| API | Node.js, Express | Public content, contact form, admin endpoints |
| Database | PostgreSQL (Neon), Prisma ORM | Content, images, messages and sessions |
| Security | Zod, Helmet, bcrypt, rate limits | Checks input, protects the login, limits spam |
| Hosting | Vercel | Site and API, deployed on every push to `main` |

## Features

- 3D cards that turn towards the mouse and show what a website is made of
- Projects with a live link, the code and a page of their own
- Contact form that saves messages in the database
- Admin dashboard for projects, skills, services, blog, images, messages and SEO
- Dark and light theme, and less movement for visitors who ask for it
- Sitemap, social preview image and page titles for search engines
- Visitors keep seeing the last copy of the site when the API is down

## A closer look

![3D cards for the interface, server and database](docs/images/cards.jpg)

| Projects | On a phone |
|---|---|
| <img src="docs/images/projects.jpg" alt="Projects page" width="620"> | <img src="docs/images/phone.jpg" alt="Home page on a phone" width="224"> |

## Projects on the site

| Project | What it is | Links |
|---|---|---|
| My News | News portal with categories and sign-in | [Live](https://my-news-4nor.vercel.app) · [Code](https://github.com/mdebrahim2005/My-news) |
| BusinessEngine | Landing page in English and Bangla | [Live](https://businessengine1.netlify.app) · [Code](https://github.com/mdebrahim2005/BUSINESSENGINE-1) |
| KeenKeeper | Shows which friends you have not talked to for a while | [Live](https://keenkeeper.netlify.app) · [Code](https://github.com/mdebrahim2005/Keen-Keeper) |

## How it fits together

```mermaid
flowchart LR
  V[Visitor] --> S[Next.js site]
  A[Admin dashboard] --> S
  S -->|/api| E[Express API]
  E -->|Prisma| D[(PostgreSQL)]
```

## Run it on your computer

You need Node.js 24 and PostgreSQL. Start the API first, with the steps in [backend/README.md](backend/README.md).
The site cannot run or build without it. Then, in a second terminal:

```
npm install
npm run dev
```

The site is at `http://localhost:3000`, the dashboard at `http://localhost:3000/admin`.
Copy `.env.example` to `.env.local` only if you need other settings.
`npm run lint` checks the code and `npm run build` makes the production build.

## Find your way in the code

| Folder | What is in it |
|---|---|
| `src/app/(site)/` | Public pages |
| `src/app/admin/` | Login and dashboard |
| `src/components/` | Sections, 3D cards, buttons, forms and dashboard parts |
| `src/lib/` | Reads the content, and describes the dashboard forms |
| `backend/src/` | Express API: routes, validation, login |
| `backend/prisma/` | Database models, migrations and starting content |

More: [development notes](docs/DEVELOPMENT.md) · [design rules](DESIGN.md) · [deployment](DEPLOYMENT.md) · [test report](TEST-REPORT.md)
