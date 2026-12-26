import { AppError } from "../lib/app-error.js";
import { readSessionCookie } from "../lib/session-cookie.js";
import { findSession } from "../services/auth.js";

// Protects every route after it. The session is looked up on each request, so a
// logout or password change works immediately.
export function requireAdmin(prisma) {
  return async (req, res, next) => {
    const token = readSessionCookie(req);
    const session = token && (await findSession(prisma, token));
    if (!session) throw new AppError(401, "NOT_LOGGED_IN", "Log in to continue");

    req.admin = session.admin;
    req.sessionId = session.id;
    res.set("Cache-Control", "no-store");
    next();
  };
}
