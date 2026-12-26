import { createHash, randomBytes } from "node:crypto";
import bcrypt from "bcryptjs";

const HASH_ROUNDS = 12;
export const SESSION_DAYS = 7;

// Compared against when the email is unknown, so both cases take equally long and
// the answer time does not reveal which emails exist.
const unusedHash = bcrypt.hashSync(randomBytes(16).toString("hex"), HASH_ROUNDS);

export function hashPassword(password) {
  return bcrypt.hash(password, HASH_ROUNDS);
}

// Returns the admin, or null for a wrong email or password.
export async function checkPassword(prisma, email, password) {
  const admin = await prisma.admin.findUnique({ where: { email } });
  const matches = await bcrypt.compare(password, admin?.passwordHash ?? unusedHash);
  return matches ? admin : null;
}

// The browser gets the token, the database only its hash.
function hashToken(token) {
  return createHash("sha256").update(token).digest("hex");
}

export async function createSession(prisma, adminId) {
  const token = randomBytes(32).toString("base64url");
  const expiresAt = new Date(Date.now() + SESSION_DAYS * 24 * 60 * 60 * 1000);
  await prisma.session.deleteMany({ where: { expiresAt: { lt: new Date() } } });
  await prisma.session.create({ data: { adminId, expiresAt, tokenHash: hashToken(token) } });
  return { token, expiresAt };
}

export function findSession(prisma, token) {
  return prisma.session.findFirst({
    where: { tokenHash: hashToken(token), expiresAt: { gt: new Date() } },
    include: { admin: { select: { id: true, email: true } } },
  });
}

// Used by the create-admin script. An existing admin gets the new password and is
// logged out everywhere.
export async function saveAdmin(prisma, email, password) {
  const passwordHash = await hashPassword(password);
  return prisma.admin.upsert({
    where: { email },
    create: { email, passwordHash },
    update: { passwordHash, sessions: { deleteMany: {} } },
  });
}
