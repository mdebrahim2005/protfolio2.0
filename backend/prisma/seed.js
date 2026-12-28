// npm run db:seed
// Moves the content of the first version of the site into the database. It does
// nothing when a profile exists, so it can never overwrite your own changes.
import { readFile } from "node:fs/promises";
import { parseEnv } from "../src/config/env.js";
import { createPrisma } from "../src/lib/prisma.js";

const skills = {
  ADVANCED: ["HTML5", "CSS3", "Tailwind CSS", "Next.js"],
  INTERMEDIATE_TO_ADVANCED: ["React.js", "JavaScript"],
  INTERMEDIATE: ["Prisma ORM", "PostgreSQL"],
  BASIC: ["Node.js", "Express.js", "MongoDB"],
  LEARNING: [
    "Advanced backend development", "Python for AI automation", "AI integration and LLMs",
    "Database management", "Full-stack architecture",
  ],
  ALSO_USE: [
    "REST API integration", "Authentication concepts", "Responsive design", "UI/UX design", "Figma",
    "Git and GitHub", "Vercel and Netlify", "AI-assisted development",
  ],
};
// Used in a project, but not claimed in the Skills section.
const projectOnlySkills = ["Better Auth", "Framer Motion", "Recharts"];

const projects = [
  {
    slug: "my-news",
    title: "My News",
    summary: "A news portal where readers browse stories by category and sign in to read full articles.",
    details:
      "The stories come from Programming Hero's open news API. Accounts are handled by Better Auth and stored in MongoDB, and a check on the server sends signed-out visitors to the login page before an article loads.",
    features: [
      "News grouped by category, each with its own page",
      "Sign-in with email, Google or GitHub",
      "Full articles open only for signed-in readers",
      "A moving headline bar for the latest news",
    ],
    skills: ["Next.js", "React.js", "Tailwind CSS", "Better Auth", "MongoDB"],
    cover: ["projects/my-news.jpg", "My News home page with categories, a news feed and sign-in options"],
    liveUrl: "https://my-news-4nor.vercel.app",
    repoUrl: "https://github.com/mdebrahim2005/My-news",
  },
  {
    slug: "businessengine",
    title: "BusinessEngine",
    summary: "A landing page in English and Bangla for a creative and technology agency.",
    details:
      "A landing page built with the Next.js App Router. Framer Motion handles the movement, and the site is hosted on Netlify.",
    features: [
      "Content in both English and Bangla",
      "A WhatsApp button for direct enquiries",
      "Scroll and entrance animations",
      "Layouts for phone, tablet and desktop",
    ],
    skills: ["Next.js", "React.js", "Tailwind CSS", "Framer Motion"],
    cover: ["projects/businessengine.jpg", "BusinessEngine home page with a large headline"],
    liveUrl: "https://businessengine1.netlify.app",
    repoUrl: "https://github.com/mdebrahim2005/BUSINESSENGINE-1",
  },
  {
    slug: "keenkeeper",
    title: "KeenKeeper",
    summary: "An app that shows which friends you have not talked to for a while.",
    details:
      "Each friend has a page of their own. Check-ins are saved in the browser with localStorage, so the timeline and chart work without a server.",
    features: [
      "Friends marked as overdue, almost due or on track",
      "Quick check-ins for a call, text or video chat",
      "A timeline of past check-ins",
      "A chart of how you keep in touch",
    ],
    skills: ["Next.js", "React.js", "Tailwind CSS", "Recharts"],
    liveUrl: "https://keenkeeper.netlify.app",
    repoUrl: "https://github.com/mdebrahim2005/Keen-Keeper",
  },
];

const withPosition = (items) => items.map((item, position) => ({ ...item, position }));

const services = withPosition([
  { title: "Responsive websites", description: "Landing pages, business sites and portfolios that work well on phones, tablets and desktops." },
  { title: "React and Next.js frontends", description: "Interfaces built from reusable components, with animation where it helps the visitor." },
  { title: "Figma to code", description: "Your design turned into clean Tailwind CSS that matches the spacing, type and colors." },
  { title: "API integration", description: "Connecting a frontend to REST APIs and sign-in, with proper loading and error states." },
]);
const processSteps = withPosition([
  { title: "Understand", description: "We talk about who the site is for and what it has to do." },
  { title: "Design", description: "I plan the pages and agree the look with you before writing code." },
  { title: "Build", description: "I build section by section, so you can see progress and comment early." },
  { title: "Launch", description: "I test on different screen sizes, put it online and hand over the code." },
]);

async function addImage(tx, path, alt) {
  const data = await readFile(new URL(`../../src/assets/${path}`, import.meta.url));
  const filename = path.split("/").pop();
  const media = await tx.media.create({ data: { filename, alt, mimeType: "image/jpeg", size: data.length, data } });
  return media.id;
}

export async function seed(prisma) {
  if (await prisma.profile.findUnique({ where: { id: 1 } })) return false;

  // All or nothing: a failure halfway leaves the database as it was.
  await prisma.$transaction(
    async (tx) => {
      await tx.profile.create({
        data: {
          name: "Md Ibrahim",
          role: "Aspiring Full-Stack Web Developer",
          headline: "I’m Ibrahim. I build websites with Next.js and React.",
          intro: "The frontend is where I’m strongest. Now I’m working towards full-stack, with Node.js, Prisma and PostgreSQL.",
          about: [
            "I’m a web developer who likes taking an idea and turning it into something people can open and use. Most of my time goes into interfaces: layout, type, spacing and how a page feels on a phone.",
            "I’m still learning, and I say so. My backend skills are growing, and I’m studying Python and AI tools to automate everyday work.",
          ],
          location: "Bangladesh",
          studying: "HSC, then Computer Science and Engineering",
          goal: "Becoming a software engineer",
          whatsapp: "+880 1337-372024",
          heroImageId: await addImage(tx, "ibrahim-portrait.jpg", "Md Ibrahim in a navy and white hoodie, with city lights behind"),
          aboutImageId: await addImage(tx, "ibrahim-working.jpg", "Ibrahim working on a laptop at a round table"),
          socialLinks: {
            create: withPosition([
              { label: "GitHub", url: "https://github.com/mdebrahim2005" },
              { label: "Facebook", url: "https://www.facebook.com/id.ebrahim.58" },
            ]),
          },
        },
      });

      for (const [level, names] of Object.entries(skills)) {
        await tx.skill.createMany({ data: withPosition(names.map((name) => ({ name, level }))) });
      }
      await tx.skill.createMany({ data: projectOnlySkills.map((name) => ({ name })) });

      for (const [position, { skills: names, cover, ...project }] of projects.entries()) {
        await tx.project.create({
          data: {
            ...project,
            position,
            isPublished: true,
            cover: cover ? { connect: { id: await addImage(tx, ...cover) } } : undefined,
            skills: { create: names.map((name, index) => ({ position: index, skill: { connect: { name } } })) },
          },
        });
      }

      await tx.education.create({
        data: {
          title: "Higher Secondary Certificate (HSC)",
          description: "My next goal is a degree in Computer Science and Engineering.",
          isPublished: true,
        },
      });
      await tx.service.createMany({ data: services });
      await tx.processStep.createMany({ data: processSteps });
      await tx.seoPage.createMany({
        data: [
          { page: "home", title: "Md Ibrahim | Aspiring Full-Stack Web Developer", description: "Portfolio of Md Ibrahim, an aspiring full-stack web developer in Bangladesh working with Next.js, React and Tailwind CSS." },
          { page: "projects", title: "Projects", description: "Websites and apps built by Md Ibrahim with Next.js, React and Tailwind CSS." },
          { page: "blog", title: "Blog", description: "Notes by Md Ibrahim on building websites and learning full-stack development." },
        ],
      });
    },
    { timeout: 30_000 },
  );
  return true;
}

if (import.meta.main) {
  const prisma = createPrisma(parseEnv(process.env).DATABASE_URL);
  try {
    const isSeeded = await seed(prisma);
    console.log(isSeeded ? "The site content is now in the database." : "A profile already exists, so nothing was changed.");
  } finally {
    await prisma.$disconnect();
  }
}
