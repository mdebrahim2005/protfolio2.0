import { Router } from "express";
import { sendSuccess } from "../../lib/response.js";
import { validate } from "../../middleware/validate.js";
import { contactDetailsSchema, profileSchema, seoParams, seoSchema } from "../../schemas/content.js";

// Pages with one form instead of a list. GET answers null until it is first saved.

export function profileRouter(prisma) {
  const router = Router();
  const where = { id: 1 };

  router.get("/", async (req, res) => sendSuccess(res, await prisma.profile.findUnique({ where })));

  router.put("/", validate({ body: profileSchema }), async (req, res) => {
    const data = req.valid.body;
    sendSuccess(res, await prisma.profile.upsert({ where, create: data, update: data }));
  });

  return router;
}

export function contactDetailsRouter(prisma) {
  const router = Router();
  const where = { id: 1 };
  const select = { email: true, whatsapp: true, meetingUrl: true };

  router.get("/", async (req, res) => sendSuccess(res, await prisma.profile.findUnique({ where, select })));

  router.put("/", validate({ body: contactDetailsSchema }), async (req, res) => {
    sendSuccess(res, await prisma.profile.update({ where, select, data: req.valid.body }));
  });

  return router;
}

export function seoRouter(prisma) {
  const router = Router();

  router.get("/:page", validate({ params: seoParams }), async (req, res) => {
    sendSuccess(res, await prisma.seoPage.findUnique({ where: req.valid.params }));
  });

  router.put("/:page", validate({ params: seoParams, body: seoSchema }), async (req, res) => {
    const { params: where, body: data } = req.valid;
    sendSuccess(res, await prisma.seoPage.upsert({ where, create: { ...where, ...data }, update: data }));
  });

  return router;
}
