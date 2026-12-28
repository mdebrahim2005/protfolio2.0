import express from "express";
import { createRateLimitStore } from "./lib/rate-limit-store.js";
import { errorHandler } from "./middleware/error-handler.js";
import { notFound } from "./middleware/not-found.js";
import { corsPolicy, requestLimit, securityHeaders, trustedOriginOnly, visitorAddress } from "./middleware/security.js";
import { adminRouter } from "./routes/admin/index.js";
import { authRouter } from "./routes/auth.js";
import { healthRouter } from "./routes/health.js";
import { contentRouter, mediaRouter, messagesRouter } from "./routes/public.js";

// Requests allowed per visitor in 15 minutes.
const defaultLimits = { all: 1000, failedLogins: 5, messages: 5 };

// Builds the app without starting it, so tests can use their own settings.
// The order matters: each request passes these steps from top to bottom.
export function createApp({ env, prisma, limits }) {
  const { all, failedLogins, messages } = { ...defaultLimits, ...limits };
  const loginLimit = requestLimit({ limit: failedLogins, store: createRateLimitStore(prisma, "login") });
  const contactLimit = requestLimit({ limit: messages, store: createRateLimitStore(prisma, "message") });

  const app = express();
  app.set("trust proxy", env.TRUST_PROXY);

  app.use(securityHeaders());
  app.use(corsPolicy(env.CORS_ORIGINS));
  app.use(visitorAddress(env.PROXY_SECRET));
  app.use(requestLimit({ limit: all }));
  app.use(trustedOriginOnly(env.CORS_ORIGINS));
  app.use(express.json({ limit: "100kb" }));

  app.use("/health", healthRouter(prisma));
  app.use("/content", contentRouter(prisma));
  app.use("/media", mediaRouter(prisma));
  app.use("/messages", messagesRouter({ prisma, contactLimit }));
  app.use("/auth", authRouter({ prisma, env, loginLimit }));
  app.use("/admin", adminRouter({ prisma, loginLimit }));

  app.use(notFound);
  app.use(errorHandler);
  return app;
}
