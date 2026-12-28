import "express"; // Vercel recognises the server file by this import.
import { createApp } from "./create-app.js";
import { parseEnv } from "./config/env.js";
import { createPrisma } from "./lib/prisma.js";

function readEnv() {
  try {
    return parseEnv(process.env);
  } catch (error) {
    console.error(error.message);
    process.exit(1);
  }
}

const env = readEnv();
const prisma = createPrisma(env.DATABASE_URL);

const server = createApp({ env, prisma }).listen(env.PORT, (error) => {
  if (error) {
    console.error(`The server could not start: ${error.message}`);
    process.exit(1);
  }
  console.log(`API running at http://localhost:${server.address().port}`);
});

// Finish open requests, then close the database connections.
function shutDown() {
  server.close(async () => {
    await prisma.$disconnect();
    process.exit(0);
  });
}

process.on("SIGINT", shutDown);
process.on("SIGTERM", shutDown);
