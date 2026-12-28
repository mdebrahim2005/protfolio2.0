import { formatDate, formatPeriod } from "./format-date";
import { skillLevels } from "./skill-levels";

// Describes every list in the dashboard: its fields and how one item looks in the
// list. ResourceManager builds the page from this, so a new field is one new line.

const position = { name: "position", label: "Order", type: "number", hint: "Smaller numbers come first" };
const isPublished = { name: "isPublished", label: "Show on the website", type: "checkbox" };
const draftOrLive = (item) => (item.isPublished ? "Published" : "Draft");

const titledText = [
  { name: "title", label: "Title" },
  { name: "description", label: "Description", type: "textarea" },
  position,
];

export const resources = {
  projects: {
    title: "Projects",
    singular: "project",
    path: "/projects",
    fields: [
      { name: "title", label: "Title" },
      { name: "slug", label: "Slug", slugFrom: "title", hint: "The last part of the page address" },
      { name: "summary", label: "Summary", type: "textarea", hint: "One sentence for the project list" },
      { name: "details", label: "How it works", type: "textarea" },
      { name: "features", label: "What it does", type: "lines", optional: true, hint: "One feature per line" },
      { name: "skillIds", label: "Built with", type: "skills", optional: true },
      { name: "coverId", label: "Cover image", type: "media", optional: true },
      { name: "liveUrl", label: "Live site", type: "url", optional: true },
      { name: "repoUrl", label: "Code", type: "url", optional: true },
      position,
      isPublished,
    ],
    describe: (item) => ({ title: item.title, detail: item.summary, status: draftOrLive(item) }),
  },
  skills: {
    title: "Skills",
    singular: "skill",
    path: "/skills",
    fields: [
      { name: "name", label: "Name" },
      {
        name: "level",
        label: "Level",
        type: "select",
        optional: true,
        options: skillLevels,
        emptyLabel: "Only used in projects",
        hint: "A skill without a level is not shown in the Skills section",
      },
      position,
    ],
    describe: (item) => ({
      title: item.name,
      detail: skillLevels.find((level) => level.value === item.level)?.label ?? "Only used in projects",
    }),
  },
  services: {
    title: "Services",
    singular: "service",
    path: "/services",
    fields: titledText,
    describe: (item) => ({ title: item.title, detail: item.description }),
  },
  processSteps: {
    title: "How I work",
    singular: "step",
    path: "/process-steps",
    fields: titledText,
    describe: (item) => ({ title: item.title, detail: item.description }),
  },
  experience: {
    title: "Experience",
    singular: "experience",
    path: "/experience",
    fields: [
      { name: "title", label: "Role" },
      { name: "company", label: "Company or client" },
      { name: "description", label: "What you did", type: "textarea" },
      { name: "startDate", label: "Start date", type: "date" },
      { name: "endDate", label: "End date", type: "date", optional: true, hint: "Empty means you still work there" },
      isPublished,
    ],
    describe: (item) => ({
      title: item.title,
      detail: `${item.company}, ${formatPeriod(item.startDate, item.endDate)}`,
      status: draftOrLive(item),
    }),
  },
  education: {
    title: "Education",
    singular: "education",
    path: "/education",
    fields: [
      { name: "title", label: "Degree or certificate" },
      { name: "institution", label: "School or college", optional: true },
      { name: "description", label: "Description", type: "textarea", optional: true },
      { name: "startDate", label: "Start date", type: "date", optional: true },
      { name: "endDate", label: "End date", type: "date", optional: true, hint: "Empty means you still study there" },
      isPublished,
    ],
    describe: (item) => ({
      title: item.title,
      detail: [item.institution, formatPeriod(item.startDate, item.endDate)].filter(Boolean).join(", "),
      status: draftOrLive(item),
    }),
  },
  testimonials: {
    title: "Testimonials",
    singular: "testimonial",
    path: "/testimonials",
    fields: [
      { name: "quote", label: "Quote", type: "textarea", hint: "Only real words, with the person's permission" },
      { name: "authorName", label: "Name" },
      { name: "authorRole", label: "Role and company", optional: true },
      { name: "projectId", label: "Project", type: "select", optional: true, optionsFrom: "/projects", emptyLabel: "No project" },
      position,
      isPublished,
    ],
    describe: (item) => ({ title: item.authorName, detail: item.quote, status: draftOrLive(item) }),
  },
  posts: {
    title: "Blog",
    singular: "post",
    path: "/posts",
    fields: [
      { name: "title", label: "Title" },
      { name: "slug", label: "Slug", slugFrom: "title", hint: "The last part of the page address" },
      { name: "excerpt", label: "Summary", type: "textarea", hint: "One or two sentences for the post list" },
      { name: "body", label: "Text", type: "blocks" },
      { name: "publishedAt", label: "Publish date", type: "date", optional: true, hint: "Empty keeps the post a draft. A later date waits until then" },
    ],
    describe: (item) => ({
      title: item.title,
      detail: item.excerpt,
      status: item.publishedAt ? formatDate(item.publishedAt) : "Draft",
    }),
  },
  socialLinks: {
    title: "Social links",
    singular: "link",
    path: "/social-links",
    fields: [
      { name: "label", label: "Name", hint: "For example GitHub" },
      { name: "url", label: "Address", type: "url" },
      position,
    ],
    describe: (item) => ({ title: item.label, detail: item.url }),
  },
};

export const forms = {
  profile: [
    { name: "name", label: "Name" },
    { name: "role", label: "Role" },
    { name: "headline", label: "Headline", hint: "The big sentence at the top of the home page" },
    { name: "intro", label: "Introduction", type: "textarea" },
    { name: "heroImageId", label: "Top photo", type: "media", optional: true },
    { name: "about", label: "About me", type: "lines", hint: "One paragraph per line" },
    { name: "aboutImageId", label: "About photo", type: "media", optional: true },
    { name: "location", label: "Based in", optional: true },
    { name: "studying", label: "Studying", optional: true },
    { name: "goal", label: "Working towards", optional: true },
  ],
  contactDetails: [
    { name: "email", label: "Email", type: "email", optional: true, hint: "Visitors can see this" },
    { name: "whatsapp", label: "WhatsApp number", type: "tel", optional: true, hint: "Start with + and the country code" },
    {
      name: "meetingUrl",
      label: "Google meeting page",
      type: "url",
      optional: true,
      hint: "The link of your booking page in Google Calendar. It adds a meeting button to the top of the site",
    },
  ],
  seo: [
    { name: "title", label: "Title", hint: "Up to 70 characters. Search results show it as the link" },
    { name: "description", label: "Description", type: "textarea", hint: "Up to 200 characters, shown under the link" },
    { name: "imageId", label: "Share image", type: "media", optional: true, hint: "Without one, the site uses its own picture" },
  ],
};
