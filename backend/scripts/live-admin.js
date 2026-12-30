// Started by live-admin.cmd. Takes the database settings that were copied in Vercel,
// saves them in .env.live (which Git ignores) and starts create-admin.js for the live site.
import { execFileSync, spawnSync } from "node:child_process";
import { writeFileSync } from "node:fs";

const SITE = "https://mdibrahim5.vercel.app";
const powershell = (command) =>
  execFileSync("powershell", ["-NoProfile", "-Command", command], { encoding: "utf8" });

// Keeps only the two addresses that are needed. Gives null when the copied text is something else.
export function readSnippet(text) {
  const lines = ["SUPABASE_POSTGRES_URL", "SUPABASE_POSTGRES_URL_NON_POOLING"].map(
    (name) => text.match(new RegExp(`^${name}="?postgres(?:ql)?://[^\\s"*]+"?`, "m"))?.[0],
  );
  return lines.every(Boolean) ? lines.join("\n") : null;
}

if (import.meta.main) {
  let settings = null;
  while (!settings) {
    console.log("\n1. Chrome: portfolio-supabase page in Vercel, click 'Copy Snippet'.");
    console.log("2. Come back to this window and press any key.\n");
    spawnSync("cmd", ["/c", "pause"], { stdio: "inherit" });
    settings = readSnippet(powershell("Get-Clipboard -Raw"));
    if (!settings) console.log("\nThe snippet was not found. If Vercel shows ****, click 'Show secret' first, then copy again.");
  }

  writeFileSync(".env.live", `# Live database. Never share this file. It is not sent to GitHub.\nCORS_ORIGINS=${SITE}\n${settings}\n`);
  powershell("Set-Clipboard -Value ' '"); // The address should not stay in the clipboard.
  console.log("\nSnippet saved. Now type your email and a new password.");
  console.log("Nothing appears while you type the password. That is normal.\n");

  const { status } = spawnSync(process.execPath, ["--env-file=.env.live", "scripts/create-admin.js"], { stdio: "inherit" });
  console.log(status === 0 ? `\nDone. Log in at ${SITE}/admin` : "\nIt did not work. Send Claude the error text above, not a screenshot of .env.live.");
}
