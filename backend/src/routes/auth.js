import { Router } from "express";
import { AppError } from "../lib/app-error.js";
import { sendSuccess } from "../lib/response.js";
import { clearSessionCookie, setSessionCookie } from "../lib/session-cookie.js";
import { requireAdmin } from "../middleware/require-admin.js";
import { validate } from "../middleware/validate.js";
import { loginSchema } from "../schemas/auth.js";
import { checkPassword, createSession } from "../services/auth.js";

export function authRouter({ prisma, env, loginLimit }) {
  const router = Router();

  router.post("/login", loginLimit, validate({ body: loginSchema }), async (req, res) => {
    const { email, password } = req.valid.body;
    const admin = await checkPassword(prisma, email, password);
    // One message for both cases, so nobody can find out which part was wrong.
    if (!admin) throw new AppError(401, "WRONG_LOGIN", "The email or password is wrong");

    // Only failed logins count towards the limit.
    await loginLimit.resetKey(req.visitor);
    setSessionCookie(res, env, await createSession(prisma, admin.id));
    sendSuccess(res, { email: admin.email });
  });

  router.use(requireAdmin(prisma));

  router.get("/me", (req, res) => sendSuccess(res, { email: req.admin.email }));

  router.post("/logout", async (req, res) => {
    await prisma.session.deleteMany({ where: { id: req.sessionId } });
    clearSessionCookie(res, env);
    sendSuccess(res, null);
  });

  return router;
}
