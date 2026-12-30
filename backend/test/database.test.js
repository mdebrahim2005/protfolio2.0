import assert from "node:assert/strict";
import { after, before, test } from "node:test";
import { createPrisma } from "../src/lib/prisma.js";

// These tests write to a real PostgreSQL database, so they only run against one
// whose name ends in "_test". Your normal database is never touched.
const url = process.env.TEST_DATABASE_URL;
const isTestDatabase = url ? new URL(url).pathname.endsWith("_test") : false;
if (url && !isTestDatabase) throw new Error('The TEST_DATABASE_URL database name must end in "_test"');
const options = { skip: url ? false : "TEST_DATABASE_URL is not set" };

const project = { slug: "p", title: "P", summary: "S", details: "D" };
let prisma;

before(() => {
  if (url) prisma = createPrisma(url);
});
after(() => prisma?.$disconnect());

// Runs the steps in a transaction and always undoes them.
async function inRollback(steps) {
  const undo = new Error("undo");
  await assert.rejects(
    prisma.$transaction(async (tx) => {
      await steps(tx);
      throw undo;
    }),
    (error) => {
      if (error !== undo) throw error;
      return true;
    },
  );
}

test("a project lists its skills in order, and deleting it keeps the skills", options, () =>
  inRollback(async (tx) => {
    const created = await tx.project.create({
      data: {
        ...project,
        skills: {
          create: [
            { position: 2, skill: { create: { name: "React.js", level: "INTERMEDIATE_TO_ADVANCED" } } },
            { position: 1, skill: { create: { name: "Next.js", level: "ADVANCED" } } },
          ],
        },
      },
      include: { skills: { orderBy: { position: "asc" }, include: { skill: true } } },
    });
    assert.deepEqual(created.skills.map((item) => item.skill.name), ["Next.js", "React.js"]);
    assert.equal(created.isPublished, false);

    await tx.project.delete({ where: { id: created.id } });
    assert.equal(await tx.projectSkill.count({ where: { projectId: created.id } }), 0);
    assert.equal(await tx.skill.count({ where: { name: { in: ["Next.js", "React.js"] } } }), 2);
  }),
);

test("deleting a project keeps its testimonial", options, () =>
  inRollback(async (tx) => {
    const { id } = await tx.project.create({ data: project });
    const quote = await tx.testimonial.create({ data: { quote: "Q", authorName: "A", projectId: id } });
    await tx.project.delete({ where: { id } });
    assert.equal((await tx.testimonial.findUnique({ where: { id: quote.id } })).projectId, null);
  }),
);

test("deleting an admin deletes the sessions", options, () =>
  inRollback(async (tx) => {
    const admin = await tx.admin.create({
      data: {
        email: "admin@example.com",
        passwordHash: "test",
        sessions: { create: { tokenHash: "test", expiresAt: new Date(Date.now() + 60_000) } },
      },
    });
    await tx.admin.delete({ where: { id: admin.id } });
    assert.equal(await tx.session.count({ where: { adminId: admin.id } }), 0);
  }),
);

test("the profile owns its social links", options, () =>
  inRollback(async (tx) => {
    const profile = await tx.profile.create({
      data: {
        name: "N", role: "R", headline: "H", intro: "I", about: ["One", "Two"],
        socialLinks: { create: { label: "GitHub", url: "https://github.com" } },
      },
      include: { socialLinks: true },
    });
    assert.equal(profile.id, 1);
    assert.equal(profile.socialLinks.length, 1);
  }),
);

// A failed statement ends its transaction, so each of these gets its own.
async function rejectsWith(steps, check) {
  await assert.rejects(prisma.$transaction(steps), check);
}

test("a skill that a project uses cannot be deleted", options, () =>
  rejectsWith(
    async (tx) => {
      const skill = await tx.skill.create({ data: { name: "Used" } });
      await tx.project.create({ data: { ...project, skills: { create: { skillId: skill.id } } } });
      await tx.skill.delete({ where: { id: skill.id } });
    },
    (error) => error.code === "P2003",
  ),
);

test("two projects cannot share a slug", options, () =>
  rejectsWith(
    async (tx) => {
      await tx.project.create({ data: project });
      await tx.project.create({ data: project });
    },
    (error) => error.code === "P2002",
  ),
);

test("a second profile is refused", options, () =>
  rejectsWith(
    (tx) => tx.profile.create({ data: { id: 2, name: "N", role: "R", headline: "H", intro: "I" } }),
    /Profile_single_row/,
  ),
);

test("every table is closed to Supabase's public web API", options, async () => {
  const open = await prisma.$queryRaw`
    SELECT relname::text FROM pg_class
    WHERE relnamespace = 'public'::regnamespace AND relkind = 'r' AND NOT relrowsecurity`;
  assert.deepEqual(open, []);
});
