import express, { Router } from "express";
import { AppError } from "../../lib/app-error.js";
import { sendSuccess } from "../../lib/response.js";
import { validate } from "../../middleware/validate.js";
import { idParams } from "../../schemas/common.js";
import { mediaQuery, mediaSchema } from "../../schemas/content.js";
import { detectImageType } from "../../services/images.js";

// Lists must not load the images themselves.
const omit = { data: true };

export function adminMediaRouter(prisma) {
  const router = Router();

  router.get("/", async (req, res) => {
    sendSuccess(res, await prisma.media.findMany({ omit, orderBy: { createdAt: "desc" } }));
  });

  // The request body is the file itself; its name and description are in the address.
  router.post(
    "/",
    express.raw({ type: "image/*", limit: "4mb" }),
    validate({ query: mediaQuery }),
    async (req, res) => {
      const mimeType = detectImageType(req.body);
      if (!mimeType) throw new AppError(400, "NOT_AN_IMAGE", "Choose a JPEG, PNG or WebP image");
      const media = await prisma.media.create({
        omit,
        data: { ...req.valid.query, mimeType, size: req.body.length, data: req.body },
      });
      sendSuccess(res, media, 201);
    },
  );

  router.put("/:id", validate({ params: idParams, body: mediaSchema }), async (req, res) => {
    sendSuccess(res, await prisma.media.update({ omit, where: req.valid.params, data: req.valid.body }));
  });

  router.delete("/:id", validate({ params: idParams }), async (req, res) => {
    await prisma.media.delete({ omit, where: req.valid.params });
    sendSuccess(res, null);
  });

  return router;
}
