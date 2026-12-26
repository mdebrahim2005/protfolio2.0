import { cacheLife, cacheTag } from "next/cache";
import { API_TIMEOUT, API_URL } from "./api-url.mjs";

// All public content, in one request to the API. Next.js keeps the answer, so
// visitors do not wait for the database. Saving in /admin clears it at once.
async function getContent() {
  "use cache";
  cacheLife("hours");
  cacheTag("content");

  const response = await fetch(`${API_URL}/content`, { signal: AbortSignal.timeout(API_TIMEOUT) });
  if (!response.ok) throw new Error(`The API answered ${response.status} for /content`);
  const { data } = await response.json();
  if (!data.profile) throw new Error("The database has no profile yet. Run: npm run db:seed (in backend)");
  return data;
}

export async function getProfile() {
  return (await getContent()).profile;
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
