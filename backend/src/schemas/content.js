import { z } from "zod";
import { date, email, id, optional, position, requiredText, slug, webAddress } from "./common.js";

const isPublished = z.boolean().default(false);
const endsAfterStart = (value) => !value.startDate || !value.endDate || value.endDate >= value.startDate;
const endDateError = { path: ["endDate"], error: "The end date is before the start date" };

export const projectSchema = z.object({
  title: requiredText(),
  slug,
  summary: requiredText(400),
  details: requiredText(5000),
  features: z.array(requiredText()).max(20).default([]),
  skillIds: z.array(id).max(30).default([]).transform((ids) => [...new Set(ids)]),
  coverId: optional(id),
  liveUrl: optional(webAddress),
  repoUrl: optional(webAddress),
  isPublished,
  position,
});

export const skillSchema = z.object({
  name: requiredText(60),
  level: optional(
    z.enum(["ADVANCED", "INTERMEDIATE_TO_ADVANCED", "INTERMEDIATE", "BASIC", "LEARNING", "ALSO_USE"]),
  ),
  position,
});

export const titledTextSchema = z.object({
  title: requiredText(),
  description: requiredText(1000),
  position,
});

export const experienceSchema = z
  .object({
    title: requiredText(),
    company: requiredText(),
    description: requiredText(2000),
    startDate: date,
    endDate: optional(date),
    isPublished,
  })
  .refine(endsAfterStart, endDateError);

export const educationSchema = z
  .object({
    title: requiredText(),
    institution: optional(requiredText()),
    description: optional(requiredText(2000)),
    startDate: optional(date),
    endDate: optional(date),
    isPublished,
  })
  .refine(endsAfterStart, endDateError);

export const testimonialSchema = z.object({
  quote: requiredText(1000),
  authorName: requiredText(),
  authorRole: optional(requiredText()),
  projectId: optional(id),
  isPublished,
  position,
});

export const postSchema = z.object({
  title: requiredText(),
  slug,
  excerpt: requiredText(400),
  body: z
    .array(z.object({ type: z.enum(["text", "heading", "code"]), text: z.string().trim().min(1, "This block is empty").max(10000) }))
    .min(1, "Add at least one block")
    .max(200),
  publishedAt: optional(date),
});

export const profileSchema = z.object({
  name: requiredText(),
  role: requiredText(),
  headline: requiredText(),
  intro: requiredText(500),
  about: z.array(requiredText(2000)).min(1, "Write at least one paragraph").max(10),
  location: optional(requiredText()),
  studying: optional(requiredText()),
  goal: optional(requiredText()),
  heroImageId: optional(id),
  aboutImageId: optional(id),
});

export const contactDetailsSchema = z.object({
  email: optional(email),
  whatsapp: optional(
    z.string().trim().regex(/^\+[\d\s-]{8,20}$/, "Start with + and the country code, for example +880 1700-000000"),
  ),
  // Only Google's own booking pages, so visitors always land where the button says.
  meetingUrl: optional(
    z.string().trim().regex(
      /^https:\/\/(calendar\.app\.google|calendar\.google\.com\/calendar)\/\S+$/,
      "Paste the link of your Google booking page. It starts with https://calendar.app.google/",
    ),
  ),
});

export const socialLinkSchema = z.object({ label: requiredText(40), url: webAddress, position });

export const seoParams = z.object({ page: z.enum(["home", "projects", "blog"]) });
export const seoSchema = z.object({
  title: requiredText(70),
  description: requiredText(200),
  imageId: optional(id),
});

export const mediaQuery = z.object({ filename: requiredText(), alt: requiredText(300) });
export const mediaSchema = z.object({ alt: requiredText(300) });

export const messageSchema = z.object({
  name: requiredText(100),
  email,
  body: requiredText(1000),
});
export const messageUpdateSchema = z.object({ isRead: z.boolean() });
