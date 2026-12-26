import { cookies } from "next/headers";
import { API_TIMEOUT, API_URL } from "./api-url.mjs";

// Asks the API who is logged in. Returns { email }, or null for a visitor.
export async function getAdmin() {
  const session = (await cookies()).get("admin_session");
  if (!session) return null;

  const response = await fetch(`${API_URL}/auth/me`, {
    headers: { Cookie: `admin_session=${session.value}` },
    cache: "no-store",
    signal: AbortSignal.timeout(API_TIMEOUT),
  });
  if (response.status === 401) return null;
  if (!response.ok) throw new Error(`The API answered ${response.status} for /auth/me`);
  return (await response.json()).data;
}
