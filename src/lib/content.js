import { cacheLife, cacheTag } from "next/cache";
import { API_TIMEOUT, API_URL } from "./api-url.mjs";
import { navLinks } from "./site";

// The API is briefly away while it restarts, which happens on every saved file during
// development. So a lost connection is tried again for about ten seconds.
async function fetchWithRetry(url, retries = 12) {
  try {
    return await fetch(url, { signal: AbortSignal.timeout(API_TIMEOUT) });
  } catch (error) {
    if (retries === 0 || error.name === "TimeoutError") throw error;
    await new Promise((resolve) => setTimeout(resolve, 700));
    return fetchWithRetry(url, retries - 1);
  }
}

// All public content, in one request to the API. Next.js keeps the answer, so
// visitors do not wait for the database. Saving in /admin clears it at once.
// It is refreshed every hour, but an old copy may be used for a month: when the API is
// down, visitors keep seeing the site instead of an error.
async function getContent() {
  "use cache";
  cacheLife({ stale: 300, revalidate: 3600, expire: 30 * 24 * 3600 });
  cacheTag("content");

  const response = await fetchWithRetry(`${API_URL}/content`);
  if (!response.ok) throw new Error(`The API answered ${response.status} for /content`);
  const { data } = await response.json();
  if (!data.profile) throw new Error("The database has no profile yet. Run: npm run db:seed (in backend)");
  return data;
}

export async function getProfile() {
  return (await getContent()).profile;
}

// The menu without links to sections that are empty, and so not on the page.
export async function getNavLinks() {
  const content = await getContent();
  return navLinks.filter(({ needs }) => !needs || content[needs].length > 0);
}

// Links shown in the footer and the Contact section.
export async function getSocialLinks() {
  const { socialLinks, whatsapp } = await getProfile();
  const links = socialLinks.map(({ label, url }) => ({ label, href: url }));
  if (whatsapp) links.push({ label: "WhatsApp", href: whatsappUrl(whatsapp) });
  return links;
}

export function whatsappUrl(number) {
  return `https://wa.me/${number.replace(/\D/g, "")}`;
}

export async function getSkills() {
  return (await getContent()).skills;
}

export async function getProjects() {
  return (await getContent()).projects;
}

export async function getProject(slug) {
  return (await getProjects()).find((project) => project.slug === slug);
}

export async function getPosts() {
  return (await getContent()).posts;
}

export async function getPost(slug) {
  return (await getPosts()).find((post) => post.slug === slug);
}

export async function getExperience() {
  return (await getContent()).experience;
}

export async function getEducation() {
  return (await getContent()).education;
}

export async function getServices() {
  return (await getContent()).services;
}

export async function getProcessSteps() {
  return (await getContent()).processSteps;
}

export async function getTestimonials() {
  return (await getContent()).testimonials;
}

export async function getSeo(page) {
  return (await getContent()).seo[page];
}
