import { Router } from "express";
import { AppError } from "../lib/app-error.js";
import { sendSuccess } from "../lib/response.js";
import { validate } from "../middleware/validate.js";
import { idParams } from "../schemas/common.js";
import { messageSchema } from "../schemas/content.js";

const image = { select: { id: true, alt: true } };
const byPosition = [{ position: "asc" }, { id: "asc" }];

// Everything the public site shows, in one request. Drafts never leave the server.
export function contentRouter(prisma) {
  const router = Router();

  router.get("/", async (req, res) => {
    const published = { isPublished: true };
    const [profile, skills, projects, experience, education, services, processSteps, testimonials, posts, seo] =
      await Promise.all([
        prisma.profile.findUnique({
          where: { id: 1 },
          include: { heroImage: image, aboutImage: image, socialLinks: { orderBy: byPosition } },
        }),
        prisma.skill.findMany({ where: { level: { not: null } }, orderBy: byPosition }),
        prisma.project.findMany({
          where: published,
          orderBy: [{ position: "asc" }, { createdAt: "desc" }],
          include: { cover: image, skills: { orderBy: { position: "asc" }, include: { skill: true } } },
        }),
        prisma.experience.findMany({ where: published, orderBy: { startDate: "desc" } }),
        prisma.education.findMany({
          where: published,
          orderBy: [{ startDate: { sort: "desc", nulls: "last" } }, { id: "asc" }],
        }),
        prisma.service.findMany({ orderBy: byPosition }),
        prisma.processStep.findMany({ orderBy: byPosition }),
        prisma.testimonial.findMany({ where: published, orderBy: byPosition }),
        prisma.post.findMany({
          where: { publishedAt: { lte: new Date() } },
          orderBy: { publishedAt: "desc" },
        }),
        prisma.seoPage.findMany({ include: { image } }),
      ]);

    sendSuccess(res, {
      profile,
      skills,
      projects: projects.map((project) => ({ ...project, skills: project.skills.map((link) => link.skill.name) })),
      experience,
      education,
      services,
      processSteps,
      testimonials,
      posts,
      seo: Object.fromEntries(seo.map((entry) => [entry.page, entry])),
    });
  });

  return router;
}

export function messagesRouter({ prisma, contactLimit }) {
  const router = Router();

  router.post("/", contactLimit, validate({ body: messageSchema }), async (req, res) => {
    await prisma.message.create({ data: req.valid.body });
    sendSuccess(res, null, 201);
  });

  return router;
}

export function mediaRouter(prisma) {
  const router = Router();

  router.get("/:id", validate({ params: idParams }), async (req, res) => {
    const media = await prisma.media.findUnique({ where: req.valid.params });
    if (!media) throw new AppError(404, "NOT_FOUND", "The image does not exist");
    // An image never changes under the same id, so browsers may keep it.
    res.set("Cache-Control", "public, max-age=31536000, immutable");
    res.type(media.mimeType).send(Buffer.from(media.data));
  });

  return router;
}
