-- The role is now "Full-Stack Web Developer". Only the original texts are
-- replaced, so anything edited in the dashboard stays as it is.
UPDATE "Profile" SET "role" = 'Full-Stack Web Developer', "updatedAt" = CURRENT_TIMESTAMP
WHERE "role" = 'Aspiring Full-Stack Web Developer';

UPDATE "Profile" SET "intro" = 'I work across the full stack: Next.js and React on the frontend, with Node.js, Prisma and PostgreSQL behind it.', "updatedAt" = CURRENT_TIMESTAMP
WHERE "intro" LIKE 'The frontend is where I%working towards full-stack, with Node.js, Prisma and PostgreSQL.';

UPDATE "SeoPage" SET
  "title" = REPLACE("title", 'Aspiring Full-Stack', 'Full-Stack'),
  "description" = REPLACE("description", 'an aspiring full-stack', 'a full-stack')
WHERE "title" LIKE '%Aspiring Full-Stack%' OR "description" LIKE '%an aspiring full-stack%';
