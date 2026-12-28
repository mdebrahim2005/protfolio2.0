import { Router } from "express";
import { AppError } from "../../lib/app-error.js";
import { sendSuccess } from "../../lib/response.js";
import { validate } from "../../middleware/validate.js";
import { changePasswordSchema } from "../../schemas/auth.js";
import { checkPassword, hashPassword } from "../../services/auth.js";

export function accountRouter({ prisma, loginLimit }) {
  const router = Router();
  const otherSessions = (req) => ({ adminId: req.admin.id, id: { not: req.sessionId } });

  router.get("/", async (req, res) => {
    const others = await prisma.session.count({
      where: { ...otherSessions(req), expiresAt: { gt: new Date() } },
    });
    sendSuccess(res, { email: req.admin.email, otherSessions: others });
  });

  // Asks for the current password, so an unlocked computer is not enough.
  router.post("/password", loginLimit, validate({ body: changePasswordSchema }), async (req, res) => {
    const { currentPassword, newPassword } = req.valid.body;
    if (!(await checkPassword(prisma, req.admin.email, currentPassword))) {
      throw new AppError(400, "VALIDATION_ERROR", "Some values are not valid", [
        { in: "body", field: "currentPassword", message: "This is not your current password" },
      ]);
    }
    await loginLimit.resetKey(req.visitor);
    await prisma.admin.update({
      where: { id: req.admin.id },
      data: {
        passwordHash: await hashPassword(newPassword),
        sessions: { deleteMany: { id: { not: req.sessionId } } },
      },
    });
    sendSuccess(res, null);
  });

  router.post("/logout-others", async (req, res) => {
    const { count } = await prisma.session.deleteMany({ where: otherSessions(req) });
    sendSuccess(res, { loggedOut: count });
  });

  return router;
}
