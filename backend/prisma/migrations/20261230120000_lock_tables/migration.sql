-- Supabase also offers the tables through a public web API. Row level security without any
-- rule keeps that door shut. The owner of the tables, which this API logs in as, is not limited.
-- A new table needs the same line in its own migration; a test checks this.
DO $$
DECLARE name TEXT;
BEGIN
  FOR name IN SELECT tablename FROM pg_tables WHERE schemaname = 'public' LOOP
    EXECUTE format('ALTER TABLE public.%I ENABLE ROW LEVEL SECURITY', name);
  END LOOP;
END $$;
