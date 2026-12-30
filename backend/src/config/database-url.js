// Vercel's Supabase integration adds the SUPABASE_ names. On your computer DATABASE_URL is enough.

// For the running API: a shared (pooled) address.
export function getDatabaseUrl(env) {
  return env.SUPABASE_POSTGRES_URL || env.DATABASE_URL;
}

// For migrations and backups, which need a connection of their own.
export function getDirectDatabaseUrl(env) {
  return env.SUPABASE_POSTGRES_URL_NON_POOLING || getDatabaseUrl(env);
}
