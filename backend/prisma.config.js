import { defineConfig } from "prisma/config";
import { getDirectDatabaseUrl } from "./src/config/database-url.js";

// Prisma 7 does not read .env by itself. Hosted environments have no .env file.
try {
  process.loadEnvFile();
} catch (error) {
  if (error.code !== "ENOENT") throw error;
}

export default defineConfig({
  schema: "prisma/schema.prisma",
  migrations: { path: "prisma/migrations" },
  datasource: { url: getDirectDatabaseUrl(process.env) ?? "" },
});
