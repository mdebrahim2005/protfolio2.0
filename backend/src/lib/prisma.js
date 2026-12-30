import { PrismaPg } from "@prisma/adapter-pg";
import { PrismaClient } from "@prisma/client";
import { attachDatabasePool } from "@vercel/functions";
import pg from "pg";
import { supabaseCa } from "../config/supabase-ca.js";

// Supabase needs its own certificate. An sslmode in the address would replace it, so that is removed.
export function getPoolConfig(connectionString) {
  const url = new URL(connectionString);
  if (!url.hostname.endsWith(".supabase.com") && !url.hostname.endsWith(".supabase.co")) return { connectionString };
  url.searchParams.delete("sslmode");
  return { connectionString: url.href, ssl: { ca: supabaseCa } };
}

// Create this once per process: each client keeps its own pool of connections.
export function createPrisma(connectionString) {
  const pool = new pg.Pool({ ...getPoolConfig(connectionString), connectionTimeoutMillis: 5000 });
  // On Vercel, closes unused connections before the server is put to sleep. Elsewhere it does nothing.
  attachDatabasePool(pool);
  return new PrismaClient({ adapter: new PrismaPg(pool, { disposeExternalPool: true }) });
}
