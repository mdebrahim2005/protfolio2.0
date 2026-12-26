"use server";

import { updateTag } from "next/cache";
import { getAdmin } from "./admin-session";

// Makes the public site show a change right away. Anyone can call a server action,
// so it checks the login itself.
export async function refreshPublicSite() {
  if (await getAdmin()) updateTag("content");
}
