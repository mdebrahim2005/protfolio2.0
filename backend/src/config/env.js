import { z } from "zod";
import { getDatabaseUrl } from "./database-url.js";

const envSchema = z.object({
  NODE_ENV: z.enum(["development", "test", "production"]).default("development"),
  PORT: z.coerce.number().int().min(0).max(65535).default(4000),
  DATABASE_URL: z.url({ protocol: /^postgres(ql)?$/, error: "must be a postgresql:// address" }),
  // An origin has no path or trailing slash, so each value is normalised.
  CORS_ORIGINS: z
    .string({ error: "is required" })
    .transform((value) => value.split(",").map((origin) => origin.trim()).filter(Boolean))
    .pipe(z.array(z.url({ protocol: /^https?$/ }).transform((url) => new URL(url).origin)).min(1)),
  TRUST_PROXY: z.coerce.number().int().min(0).default(0),
  PROXY_SECRET: z.union([z.literal(""), z.string().min(32, "must have at least 32 characters")]).optional(),
});

// Checks all settings at once. The message names the settings, never their values.
export function parseEnv(source) {
  const result = envSchema.safeParse({ ...source, DATABASE_URL: getDatabaseUrl(source) });
  if (result.success) return result.data;

  const problems = result.error.issues.map((issue) => `- ${issue.path[0]}: ${issue.message}`);
  throw new Error(`Invalid environment variables:\n${problems.join("\n")}\nSee .env.example`);
}
