import { Router } from "express";
import { sendSuccess } from "../../lib/response.js";
import { validate } from "../../middleware/validate.js";
import { idParams } from "../../schemas/common.js";
import { messageUpdateSchema } from "../../schemas/content.js";

// Messages come from visitors, so an admin can read and delete them, not write them.
export function adminMessagesRouter(prisma) {
  const router = Router();

  router.get("/", async (req, res) => {
    sendSuccess(res, await prisma.message.findMany({ orderBy: { createdAt: "desc" }, take: 200 }));
  });

  router.put("/:id", validate({ params: idParams, body: messageUpdateSchema }), async (req, res) => {
    sendSuccess(res, await prisma.message.update({ where: req.valid.params, data: req.valid.body }));
  });

  router.delete("/:id", validate({ params: idParams }), async (req, res) => {
    await prisma.message.delete({ where: req.valid.params });
    sendSuccess(res, null);
  });

  return router;
}
