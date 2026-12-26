import { Router } from "express";
import { requireAdmin } from "../../middleware/require-admin.js";
import {
  educationSchema, experienceSchema, postSchema, projectSchema, skillSchema, socialLinkSchema,
  testimonialSchema, titledTextSchema,
} from "../../schemas/content.js";
import { accountRouter } from "./account.js";
import { crudRouter } from "./crud.js";
import { adminMediaRouter } from "./media.js";
import { adminMessagesRouter } from "./messages.js";
import { overviewRouter } from "./overview.js";
import { contactDetailsRouter, profileRouter, seoRouter } from "./single.js";

// The form sends a list of skill ids. The database stores them as ordered links.
function skillLinks(skillIds) {
  return skillIds.map((skillId, position) => ({ skillId, position }));
}

function projectsRouter(prisma) {
  return crudRouter({
    model: prisma.project,
    schema: projectSchema,
    orderBy: [{ position: "asc" }, { createdAt: "desc" }],
    include: { skills: { orderBy: { position: "asc" } } },
    toCreate: ({ skillIds, ...data }) => ({ ...data, skills: { create: skillLinks(skillIds) } }),
    toUpdate: ({ skillIds, ...data }) => ({
      ...data,
      skills: { deleteMany: {}, create: skillLinks(skillIds) },
    }),
    toJson: ({ skills, ...project }) => ({ ...project, skillIds: skills.map((link) => link.skillId) }),
  });
}

export function adminRouter({ prisma, loginLimit }) {
  const router = Router();
  const byPosition = [{ position: "asc" }, { id: "asc" }];
  const newestFirst = [{ startDate: { sort: "desc", nulls: "last" } }, { id: "asc" }];

  // Everything below needs a login. There is no admin route above this line.
  router.use(requireAdmin(prisma));

  router.use("/overview", overviewRouter(prisma));
  router.use("/projects", projectsRouter(prisma));
  router.use("/skills", crudRouter({ model: prisma.skill, schema: skillSchema, orderBy: [{ level: "asc" }, ...byPosition] }));
  router.use("/profile", profileRouter(prisma));
  router.use("/services", crudRouter({ model: prisma.service, schema: titledTextSchema, orderBy: byPosition }));
  router.use("/process-steps", crudRouter({ model: prisma.processStep, schema: titledTextSchema, orderBy: byPosition }));
  router.use("/experience", crudRouter({ model: prisma.experience, schema: experienceSchema, orderBy: { startDate: "desc" } }));
  router.use("/education", crudRouter({ model: prisma.education, schema: educationSchema, orderBy: newestFirst }));
  router.use("/testimonials", crudRouter({ model: prisma.testimonial, schema: testimonialSchema, orderBy: byPosition }));
  router.use("/posts", crudRouter({ model: prisma.post, schema: postSchema, orderBy: { createdAt: "desc" } }));
  router.use("/messages", adminMessagesRouter(prisma));
  router.use("/media", adminMediaRouter(prisma));
  router.use("/seo", seoRouter(prisma));
  router.use("/contact-details", contactDetailsRouter(prisma));
  router.use("/social-links", crudRouter({ model: prisma.socialLink, schema: socialLinkSchema, orderBy: byPosition }));
  router.use("/account", accountRouter({ prisma, loginLimit }));

  return router;
}
