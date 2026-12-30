import { spawnSync } from "node:child_process";
import { existsSync, mkdirSync, readdirSync } from "node:fs";
import path from "node:path";
import { getDirectDatabaseUrl } from "../src/config/database-url.js";

// Saves the whole database, images included, in one file, or puts such a file back.
//   npm run db:backup
//   npm run db:restore -- backups/2027-01-31T10-00-00.dump
// Both use DATABASE_URL from .env. For the live database, see DEPLOYMENT.md.

// PostgreSQL for Windows does not add its programs to the PATH.
function findProgram(name) {
  const root = "C:/Program Files/PostgreSQL";
  if (process.platform !== "win32" || !existsSync(root)) return name;
  const newestFirst = readdirSync(root).sort((a, b) => Number(b) - Number(a));
  const found = newestFirst.map((version) => `${root}/${version}/bin/${name}.exe`).find(existsSync);
  return found ?? name;
}

// The address goes in through the environment, where other programs cannot read the password.
function run(name, args, url) {
  const { hostname, port, username, password, pathname, searchParams } = new URL(url);
  const { error, status } = spawnSync(findProgram(name), args, {
    stdio: "inherit",
    env: {
      ...process.env,
      PGHOST: hostname,
      PGPORT: port || "5432",
      PGUSER: decodeURIComponent(username),
      PGPASSWORD: decodeURIComponent(password),
      PGDATABASE: pathname.slice(1),
      PGSSLMODE: searchParams.get("sslmode") ?? "prefer",
    },
  });
  if (error) console.error(`${name} could not start: ${error.message}`);
  if (error || status !== 0) process.exit(1);
}

const [command, file] = process.argv.slice(2);
const url = getDirectDatabaseUrl(process.env);
if (!url) {
  console.error("DATABASE_URL is not set");
  process.exit(1);
}

if (command === "restore") {
  if (!file || !existsSync(file)) {
    console.error("Name an existing backup file, for example: npm run db:restore -- backups/NAME.dump");
    process.exit(1);
  }
  // All or nothing: when something fails, the database stays as it was.
  run("pg_restore", ["--clean", "--if-exists", "--no-owner", "--no-privileges", "--single-transaction", "--dbname", new URL(url).pathname.slice(1), path.resolve(file)], url);
  console.log(`Restored ${file} to ${new URL(url).hostname}`);
} else {
  mkdirSync("backups", { recursive: true });
  const target = `backups/${new Date().toISOString().slice(0, 19).replaceAll(":", "-")}.dump`;
  // Logins and visitor limits are temporary, so their rows stay out.
  run("pg_dump", ["--format=custom", "--no-owner", "--no-privileges", "--exclude-table-data=\"Session\"", "--exclude-table-data=\"RateLimit\"", "--file", target], url);
  console.log(`Saved ${target}`);
}
