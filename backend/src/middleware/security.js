import { isIP } from "node:net";
import cors from "cors";
import { ipKeyGenerator, rateLimit } from "express-rate-limit";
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

// Visitors reach the API through the Next.js site, so every connection comes from there.
// The site passes on the visitor's own address, and the shared secret proves it did.
export function visitorAddress(secret) {
  return (req, res, next) => {
    const isFromSite = Boolean(secret) && req.get("x-proxy-secret") === secret;
    const passedOn = isFromSite ? req.get("x-visitor-address") : null;
    req.visitor = ipKeyGenerator(passedOn && isIP(passedOn) ? passedOn : req.ip);
    next();
  };
}

// Counts requests per visitor. Without a store it counts in memory.
export function requestLimit({ limit, store, minutes = 15 }) {
  return rateLimit({
    windowMs: minutes * 60 * 1000,
    limit,
    store,
    keyGenerator: (req) => req.visitor,
    standardHeaders: "draft-8",
    legacyHeaders: false,
    handler: (req, res, next) =>
      next(new AppError(429, "TOO_MANY_REQUESTS", "Too many attempts. Wait a few minutes and try again")),
  });
}
