import assert from "node:assert/strict";
import { after, before, beforeEach, describe, test } from "node:test";
import { seed } from "../prisma/seed.js";
import { createApp } from "../src/create-app.js";
import { parseEnv } from "../src/config/env.js";
import { createPrisma } from "../src/lib/prisma.js";
import { saveAdmin } from "../src/services/auth.js";

// Runs the real API against a real database. It empties that database first, so the
// name must end in "_test".
const url = process.env.TEST_DATABASE_URL;
if (url && !new URL(url).pathname.endsWith("_test")) {
  throw new Error('The TEST_DATABASE_URL database name must end in "_test"');
}

const ORIGIN = "http://localhost:3000";
const EMAIL = "admin@example.com";
const PASSWORD = "test-only-password";
const PNG = Buffer.from("iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNk+M9QDwADhgGAWjR9awAAAABJRU5ErkJggg==", "base64");

describe("admin API", { skip: url ? false : "TEST_DATABASE_URL is not set" }, () => {
  const servers = [];
  let prisma;
  let base;
  let cookie;

  async function emptyDatabase() {
    const tables = await prisma.$queryRaw`SELECT tablename FROM pg_tables WHERE schemaname = 'public' AND tablename <> '_prisma_migrations'`;
    const names = tables.map(({ tablename }) => `"${tablename}"`).join(", ");
    await prisma.$executeRawUnsafe(`TRUNCATE ${names} CASCADE`);
  }

  async function start(settings = {}) {
    const env = parseEnv({ NODE_ENV: "test", DATABASE_URL: url, CORS_ORIGINS: ORIGIN, ...settings.env });
    const server = createApp({ env, prisma, limits: settings.limits }).listen(0);
    servers.push(server);
    await new Promise((resolve) => server.once("listening", resolve));
    return `http://localhost:${server.address().port}`;
  }

  async function call(method, path, body, options = {}) {
    const res = await fetch((options.base ?? base) + path, {
      method,
      headers: { "Content-Type": "application/json", Origin: ORIGIN, Cookie: options.cookie ?? cookie ?? "", ...options.headers },
      body: body === undefined ? undefined : JSON.stringify(body),
    });
    return { status: res.status, headers: res.headers, ...(await res.json()) };
  }

  async function login(password = PASSWORD, options = {}) {
    const res = await call("POST", "/auth/login", { email: EMAIL, password }, options);
    return { ...res, cookie: res.headers.get("set-cookie")?.split(";")[0] };
  }

  before(async () => {
    prisma = createPrisma(url);
    await emptyDatabase();
    await saveAdmin(prisma, EMAIL, PASSWORD);
    base = await start();
  });
  // Limits are stored in the database, so one test would block the next.
  beforeEach(() => prisma.rateLimit.deleteMany());
  after(async () => {
    servers.forEach((server) => server.close());
    await emptyDatabase();
    await prisma.$disconnect();
  });

  test("every admin address refuses visitors", async () => {
    const paths = [
      "overview", "projects", "skills", "profile", "services", "process-steps", "experience", "education",
      "testimonials", "posts", "messages", "media", "seo/home", "contact-details", "social-links", "account",
    ];
    for (const path of paths) {
      assert.equal((await call("GET", `/admin/${path}`)).status, 401, path);
      assert.equal((await call("POST", `/admin/${path}`, {})).status, 401, path);
      assert.equal((await call("GET", `/admin/${path}`, undefined, { cookie: "admin_session=made-up" })).status, 401, path);
    }
  });

  test("login checks its input and gives one answer for every wrong login", async () => {
    assert.equal((await call("POST", "/auth/login", { email: "nope", password: "" })).error.details.length, 2);
    const fresh = await start();
    const wrongPassword = await login("wrong", { base: fresh });
    const wrongEmail = await call("POST", "/auth/login", { email: "other@example.com", password: "x" }, { base: fresh });
    assert.equal(wrongPassword.status, 401);
    assert.deepEqual(wrongPassword.error, wrongEmail.error);
    assert.equal(wrongPassword.cookie, undefined);
  });

  test("login sets a safe cookie and stores only hashes", async () => {
    const res = await login();
    const header = res.headers.get("set-cookie");
    assert.equal(res.status, 200);
    assert.match(header, /HttpOnly/);
    assert.match(header, /SameSite=Lax/);
    assert.doesNotMatch(header, /Secure/);
    cookie = res.cookie;

    const admin = await prisma.admin.findFirst({ include: { sessions: true } });
    assert.match(admin.passwordHash, /^\$2[ab]\$12\$/);
    assert.ok(!admin.sessions.some((session) => cookie.includes(session.tokenHash)));
    assert.equal((await call("GET", "/auth/me")).data.email, EMAIL);

    const production = await start({ env: { NODE_ENV: "production" } });
    assert.match((await login(PASSWORD, { base: production })).headers.get("set-cookie"), /Secure/);
  });

  test("the sixth wrong login is blocked, even with the right password", async () => {
    const limited = await start();
    for (let i = 0; i < 5; i++) assert.equal((await login("wrong", { base: limited })).status, 401);
    assert.equal((await login(PASSWORD, { base: limited })).status, 429);
  });

  test("changes from another website are refused", async () => {
    const res = await call("POST", "/admin/skills", { name: "X" }, { headers: { Origin: "https://evil.example" } });
    assert.equal(res.status, 403);
  });

  test("logout and expiry end a session", async () => {
    const first = await login();
    assert.equal((await call("POST", "/auth/logout", undefined, first)).status, 200);
    assert.equal((await call("GET", "/auth/me", undefined, first)).status, 401);

    const second = await login();
    await prisma.session.updateMany({ where: { id: (await prisma.session.findFirst({ orderBy: { createdAt: "desc" } })).id }, data: { expiresAt: new Date(0) } });
    assert.equal((await call("GET", "/auth/me", undefined, second)).status, 401);
  });

  const text = { title: "Title", description: "Text" };
  const post = { title: "Post", slug: "post", excerpt: "E", body: [{ type: "text", text: "Hello" }] };
  const project = { title: "P", slug: "p-one", summary: "S", details: "D" };
  const modules = [
    ["skills", { name: "React", level: "BASIC" }, { name: "React.js", level: "" }, { level: "EXPERT", name: "" }],
    ["services", text, { ...text, title: "New" }, { title: " " }],
    ["process-steps", text, { ...text, title: "New" }, {}],
    ["experience", { ...text, company: "C", startDate: "2025-01-01", endDate: "" }, { ...text, title: "New", company: "C", startDate: "2025-02-01" }, { ...text, company: "C", startDate: "2025-02-01", endDate: "2024-01-01" }],
    ["education", { title: "HSC" }, { title: "HSC 2", startDate: "2024-01-01" }, { title: "" }],
    ["testimonials", { quote: "Q", authorName: "A" }, { quote: "Q2", authorName: "A" }, { quote: "Q" }],
    ["posts", post, { ...post, title: "New", publishedAt: "2026-01-01" }, { ...post, slug: "Not A Slug", body: [] }],
    ["projects", project, { ...project, title: "New", liveUrl: "https://example.com" }, { ...project, liveUrl: "javascript:alert(1)" }],
  ];
  for (const [path, created, updated, invalid] of modules) {
    test(`${path}: create, list, read, update, delete`, async () => {
      const rejected = await call("POST", `/admin/${path}`, invalid);
      assert.equal(rejected.status, 400);
      assert.ok(rejected.error.details.length > 0);

      const { status, data } = await call("POST", `/admin/${path}`, created);
      assert.equal(status, 201);
      assert.equal((await call("GET", `/admin/${path}`)).data.length, 1);

      const changed = await call("PUT", `/admin/${path}/${data.id}`, updated);
      assert.equal(changed.status, 200);
      const [field] = Object.keys(updated);
      assert.equal((await call("GET", `/admin/${path}/${data.id}`)).data[field], updated[field]);

      assert.equal((await call("DELETE", `/admin/${path}/${data.id}`)).status, 200);
      assert.equal((await call("GET", `/admin/${path}/${data.id}`)).status, 404);
      assert.equal((await call("PUT", `/admin/${path}/${data.id}`, updated)).status, 404);
      assert.equal((await call("GET", `/admin/${path}/not-an-id`)).status, 400);
    });
  }

  test("a project keeps its skill order, and a used skill cannot be deleted", async () => {
    const a = (await call("POST", "/admin/skills", { name: "A" })).data.id;
    const b = (await call("POST", "/admin/skills", { name: "B" })).data.id;
    const { data } = await call("POST", "/admin/projects", { ...project, skillIds: [b, a] });
    assert.deepEqual(data.skillIds, [b, a]);
    assert.equal((await call("POST", "/admin/projects", project)).status, 409);
    const changed = await call("PUT", `/admin/projects/${data.id}`, { ...project, skillIds: [a] });
    assert.deepEqual(changed.data.skillIds, [a]);
    assert.equal((await call("DELETE", `/admin/skills/${a}`)).error.code, "IN_USE");
    await prisma.project.deleteMany();
    await prisma.skill.deleteMany();
  });

  test("media: upload, serve, describe, protect while in use, delete", async () => {
    const upload = (body, type = "image/png") =>
      fetch(`${base}/admin/media?filename=a.png&alt=Test`, { method: "POST", headers: { "Content-Type": type, Origin: ORIGIN, Cookie: cookie }, body });
    assert.equal((await upload("<svg onload=alert(1)>", "image/svg+xml")).status, 400);
    assert.equal((await upload(Buffer.alloc(5_000_000))).status, 413);

    const { data } = await (await upload(PNG)).json();
    assert.equal(data.data, undefined);
    const served = await fetch(`${base}/media/${data.id}`);
    assert.equal(served.headers.get("content-type"), "image/png");
    assert.deepEqual(Buffer.from(await served.arrayBuffer()), PNG);

    assert.equal((await call("PUT", `/admin/media/${data.id}`, { alt: "New" })).data.alt, "New");
    await call("POST", "/admin/projects", { ...project, coverId: data.id });
    assert.equal((await call("DELETE", `/admin/media/${data.id}`)).status, 409);
    await prisma.project.deleteMany();
    assert.equal((await call("DELETE", `/admin/media/${data.id}`)).status, 200);
    assert.equal((await fetch(`${base}/media/${data.id}`)).status, 404);
  });

  test("messages: a visitor writes, the admin reads and deletes", async () => {
    const visitor = { cookie: "" };
    assert.equal((await call("POST", "/messages", { name: "", email: "x", body: "" }, visitor)).error.details.length, 3);
    assert.equal((await call("POST", "/messages", { name: "V", email: "v@example.com", body: "Hi" }, visitor)).status, 201);
    const [message] = (await call("GET", "/admin/messages")).data;
    assert.equal((await call("GET", "/admin/overview")).data.unreadMessages, 1);
    assert.equal((await call("PUT", `/admin/messages/${message.id}`, { isRead: true })).data.isRead, true);
    assert.equal((await call("GET", "/admin/overview")).data.unreadMessages, 0);
    assert.equal((await call("DELETE", `/admin/messages/${message.id}`)).status, 200);

    const limited = await start({ limits: { messages: 1 } });
    const body = { name: "V", email: "v@example.com", body: "Hi" };
    await call("POST", "/messages", body, { ...visitor, base: limited });
    assert.equal((await call("POST", "/messages", body, { ...visitor, base: limited })).status, 429);
  });

  test("profile, contact details, social links and SEO", async () => {
    const contact = { email: "Me@Example.com", whatsapp: "+880 1700-000000" };
    assert.equal((await call("GET", "/admin/profile")).data, null);
    assert.equal((await call("PUT", "/admin/contact-details", contact)).status, 404);

    const profile = { name: "N", role: "R", headline: "H", intro: "I", about: ["One"] };
    assert.equal((await call("PUT", "/admin/profile", { ...profile, about: [] })).status, 400);
    await call("PUT", "/admin/profile", profile);
    assert.equal((await call("PUT", "/admin/contact-details", contact)).data.email, "me@example.com");
    const meetingUrl = "https://calendar.app.google/abc123";
    assert.equal((await call("PUT", "/admin/contact-details", { ...contact, meetingUrl })).data.meetingUrl, meetingUrl);
    assert.equal((await call("GET", "/content")).data.profile.meetingUrl, meetingUrl);
    for (const wrong of ["https://evil.example/calendar.app.google/x", "javascript:alert(1)"]) {
      assert.equal((await call("PUT", "/admin/contact-details", { ...contact, meetingUrl: wrong })).status, 400);
    }
    await call("PUT", "/admin/profile", { ...profile, name: "N2" });
    const saved = await prisma.profile.findFirst();
    assert.deepEqual([saved.name, saved.email], ["N2", "me@example.com"]);

    const link = await call("POST", "/admin/social-links", { label: "GitHub", url: "https://github.com" });
    assert.equal(link.status, 201);
    assert.equal((await call("DELETE", `/admin/social-links/${link.data.id}`)).status, 200);

    assert.equal((await call("PUT", "/admin/seo/home", { title: "T", description: "D" })).status, 200);
    assert.equal((await call("GET", "/admin/seo/home")).data.title, "T");
    assert.equal((await call("PUT", "/admin/seo/other", { title: "T", description: "D" })).status, 400);
  });

  test("the first content is added once, and drafts stay private", async () => {
    await emptyDatabase();
    assert.equal(await seed(prisma), true);
    assert.equal(await seed(prisma), false);
    await saveAdmin(prisma, EMAIL, PASSWORD);
    cookie = (await login()).cookie;

    await call("POST", "/admin/projects", { ...project, title: "Hidden draft" });
    await call("POST", "/admin/posts", { ...post, title: "Hidden draft" });
    await call("POST", "/admin/posts", { ...post, slug: "later", title: "Hidden draft", publishedAt: "2999-01-01" });
    const res = await fetch(`${base}/content`);
    const body = await res.text();
    const { data } = JSON.parse(body);
    assert.deepEqual(data.projects.map((item) => item.slug), ["my-news", "businessengine", "keenkeeper"]);
    assert.ok(data.projects[0].cover.alt);
    assert.equal(data.projects[0].skills[0], "Next.js");
    assert.ok(!data.skills.some((skill) => skill.name === "Recharts"));
    assert.doesNotMatch(body, /Hidden draft|passwordHash|tokenHash/);
  });

  test("changing the password logs out other devices", async () => {
    const other = await login();
    const path = "/admin/account/password";
    assert.equal((await call("GET", "/admin/account")).data.otherSessions, 1);
    assert.equal((await call("POST", path, { currentPassword: PASSWORD, newPassword: "short" })).status, 400);
    assert.equal((await call("POST", path, { currentPassword: "wrong", newPassword: "another-test-password" })).error.details[0].field, "currentPassword");
    assert.equal((await call("POST", path, { currentPassword: PASSWORD, newPassword: "another-test-password" })).status, 200);
    assert.equal((await call("GET", "/auth/me", undefined, other)).status, 401);
    assert.equal((await call("GET", "/auth/me")).status, 200);
    assert.equal((await login()).status, 401);
    const again = await login("another-test-password");
    assert.equal((await call("POST", "/admin/account/logout-others")).data.loggedOut, 1);
    assert.equal((await call("GET", "/auth/me", undefined, again)).status, 401);
  });

  test("failed logins are counted together by every copy of the API", async () => {
    const copies = [await start({ limits: { failedLogins: 3 } }), await start({ limits: { failedLogins: 3 } })];
    const attempt = async (copy, password) => (await login(password, { base: copies[copy] })).status;

    assert.deepEqual([await attempt(0, "wrong"), await attempt(1, "wrong")], [401, 401]);
    // The right password clears the count.
    assert.equal(await attempt(0, "another-test-password"), 200);
    assert.deepEqual([await attempt(0, "wrong"), await attempt(1, "wrong"), await attempt(0, "wrong")], [401, 401, 401]);
    assert.equal(await attempt(1, "wrong"), 429);

    // No address of a visitor is stored.
    const [row] = await prisma.rateLimit.findMany();
    assert.match(row.key, /^login:[0-9a-f]{64}$/);
    // The limit ends by itself.
    await prisma.rateLimit.updateMany({ data: { resetAt: new Date(Date.now() - 1000) } });
    assert.equal(await attempt(1, "another-test-password"), 200);
  });
});
