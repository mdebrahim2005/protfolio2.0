// Fixed facts for places that cannot wait for the database, such as the default
// page title. Everything else is edited at /admin.

// Used for canonical links, the sitemap and social previews.
function getSiteUrl() {
  if (process.env.NEXT_PUBLIC_SITE_URL) return process.env.NEXT_PUBLIC_SITE_URL;
  if (process.env.VERCEL_PROJECT_PRODUCTION_URL) {
    return `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}`;
  }
  return "http://localhost:3000";
}

export const site = {
  name: "Md Ibrahim",
  role: "Aspiring Full-Stack Web Developer",
  description:
    "Portfolio of Md Ibrahim, an aspiring full-stack web developer in Bangladesh working with Next.js, React and Tailwind CSS.",
  url: getSiteUrl(),
};

// `needs`: the content without which the section is not shown.
export const navLinks = [
  { label: "About", href: "/#about" },
  { label: "Skills", href: "/#skills", needs: "skills" },
  { label: "Projects", href: "/#projects" },
  { label: "Services", href: "/#services", needs: "services" },
  { label: "Contact", href: "/#contact" },
];
