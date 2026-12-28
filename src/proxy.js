import { NextResponse } from "next/server";

export const config = { matcher: "/api/:path*" };

// Tells the Express API who the visitor is, so its limits count every visitor apart.
// The secret proves that the address comes from this server and was not made up.
export function proxy(request) {
  const headers = new Headers(request.headers);
  const address = headers.get("x-forwarded-for")?.split(",")[0].trim();
  headers.delete("x-visitor-address");
  headers.delete("x-proxy-secret");

  if (process.env.PROXY_SECRET && address) {
    headers.set("x-visitor-address", address);
    headers.set("x-proxy-secret", process.env.PROXY_SECRET);
  }
  return NextResponse.next({ request: { headers } });
}
