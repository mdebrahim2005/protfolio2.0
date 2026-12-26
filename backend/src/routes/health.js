import { Router } from "express";
import { AppError } from "../lib/app-error.js";
import { sendSuccess } from "../lib/response.js";

// Asks the database a real question, so "connected" is never a guess.
export function healthRouter(prisma) {
  const router = Router();

  router.get("/", async (req, res) => {
    try {
      await prisma.$queryRaw`SELECT 1`;
    } catch (error) {
      console.error("Health check: database is not reachable.", error.code ?? error.name);
      throw new AppError(503, "DATABASE_UNAVAILABLE", "The database is not reachable");
    }
    sendSuccess(res, { status: "ok", database: "connected" });
  });

  return router;
}
