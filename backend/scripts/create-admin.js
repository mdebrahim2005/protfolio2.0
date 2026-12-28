// npm run admin:create
// Creates the admin, or sets a new password if the email already exists.
import { createInterface } from "node:readline/promises";
import { Writable } from "node:stream";
import { parseEnv } from "../src/config/env.js";
import { createPrisma } from "../src/lib/prisma.js";
import { newPassword } from "../src/schemas/auth.js";
import { email as emailSchema } from "../src/schemas/common.js";
import { saveAdmin } from "../src/services/auth.js";

// Passes text to the terminal, except while a password is typed.
let isHidden = false;
const output = new Writable({
  write(chunk, encoding, done) {
    if (!isHidden) process.stdout.write(chunk, encoding);
    done();
  },
});
const terminal = createInterface({ input: process.stdin, output, terminal: true });

// Asks again until the answer is valid.
async function ask(question, schema, hidden = false) {
  while (true) {
    // readline has to know the question: it redraws the line and would erase any other text.
    const typed = terminal.question(question);
    isHidden = hidden;
    const answer = await typed;
    isHidden = false;
    if (hidden) process.stdout.write("\n");

    const result = schema.safeParse(answer);
    if (result.success) return result.data;
    console.log(result.error.issues[0].message);
  }
}

const prisma = createPrisma(parseEnv(process.env).DATABASE_URL);
try {
  const email = await ask("Admin email: ", emailSchema);
  const password = await ask("New password (at least 12 characters, stays hidden): ", newPassword, true);
  await saveAdmin(prisma, email, password);
  console.log(`Saved. Log in at /admin with ${email}`);
} finally {
  terminal.close();
  await prisma.$disconnect();
}
