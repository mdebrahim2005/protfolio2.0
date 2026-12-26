import cors from "cors";
import { rateLimit } from "express-rate-limit";
import helmet from "helmet";
import { AppError } from "../lib/app-error.js";

export function securityHeaders() {
  return helmet();
}

// Browsers let only these websites read our responses. `credentials` allows the
// admin login cookie, which is why the list can never be "*".
export function corsPolicy(allowedOrigins) {
  return cors({ origin: allowedOrigins, credentials: true });
}

// CORS hides responses from other websites but does not stop their requests.
// This does: a change that comes from an unknown website is refused.
export function trustedOriginOnly(allowedOrigins) {
  return (req, res, next) => {
    const isChange = !["GET", "HEAD", "OPTIONS"].includes(req.method);
    const { origin } = req.headers;
    if (isChange && origin && !allowedOrigins.includes(origin)) {
      throw new AppError(403, "UNTRUSTED_ORIGIN", "This website may not send changes");
    }
    next();
  };
}

// Counts requests per visitor. With onlyFailures, successful requests are free.
export function requestLimit({ limit, minutes = 15, onlyFailures = false }) {
  return rateLimit({
    windowMs: minutes * 60 * 1000,
    limit,
    skipSuccessfulRequests: onlyFailures,
    standardHeaders: "draft-8",
    legacyHeaders: false,
    handler: (req, res, next) =>
      next(new AppError(429, "TOO_MANY_REQUESTS", "Too many attempts. Wait a few minutes and try again")),
  });
}
