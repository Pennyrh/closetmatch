# Supabase

ClosetMatch uses Supabase (Postgres) as its database. The SQL scripts are in [`../db`](../db):

1. `01_schema.sql` - the six approved tables from Specification 2
2. `02_seed.sql` - sample data (3-5 rows per table)
3. `03_policies.sql` - Row Level Security; blocks the public anon key so only the API's service-role key can access data

Run them in order in the Supabase **SQL Editor**. Full setup, environment variables and
verification steps are in [`../api/README.md`](../api/README.md).
