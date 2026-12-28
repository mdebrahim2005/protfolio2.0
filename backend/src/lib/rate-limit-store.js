import { createHash } from "node:crypto";

// Counts attempts in the database. A hosted API runs as several copies that come and go,
// so counting in memory would give every copy its own, forgetful limit.
export function createRateLimitStore(prisma, name) {
  let windowMs;
  // Only a hash is stored, not the visitor's address.
  const toKey = (visitor) => `${name}:${createHash("sha256").update(visitor).digest("hex")}`;

  return {
    init(options) {
      windowMs = options.windowMs;
    },

    // One statement, so attempts at the same moment are all counted.
    async increment(visitor) {
      const now = new Date();
      const nextReset = new Date(now.getTime() + windowMs);
      await prisma.rateLimit.deleteMany({ where: { resetAt: { lte: now } } });
      const [row] = await prisma.$queryRaw`
        INSERT INTO "RateLimit" ("key", "hits", "resetAt") VALUES (${toKey(visitor)}, 1, ${nextReset})
        ON CONFLICT ("key") DO UPDATE SET "hits" = "RateLimit"."hits" + 1
        RETURNING "hits", "resetAt"`;
      return { totalHits: row.hits, resetTime: row.resetAt };
    },

    async decrement(visitor) {
      await prisma.rateLimit.updateMany({ where: { key: toKey(visitor) }, data: { hits: { decrement: 1 } } });
    },

    async resetKey(visitor) {
      await prisma.rateLimit.deleteMany({ where: { key: toKey(visitor) } });
    },
  };
}
