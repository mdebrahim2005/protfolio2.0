import { Router } from "express";
import { sendSuccess } from "../../lib/response.js";

export function overviewRouter(prisma) {
  const router = Router();

  router.get("/", async (req, res) => {
    const [projects, publishedProjects, skills, posts, publishedPosts, testimonials, media, unreadMessages, latestMessages] =
      await Promise.all([
        prisma.project.count(),
        prisma.project.count({ where: { isPublished: true } }),
        prisma.skill.count(),
        prisma.post.count(),
        prisma.post.count({ where: { publishedAt: { lte: new Date() } } }),
        prisma.testimonial.count(),
        prisma.media.count(),
        prisma.message.count({ where: { isRead: false } }),
        prisma.message.findMany({ where: { isRead: false }, orderBy: { createdAt: "desc" }, take: 5 }),
      ]);
    sendSuccess(res, {
      projects, publishedProjects, skills, posts, publishedPosts, testimonials, media, unreadMessages, latestMessages,
    });
  });

  return router;
}
