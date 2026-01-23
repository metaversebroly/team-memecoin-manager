# Supabase Migrations

## How to Execute Migrations

### Step 1: Open Supabase SQL Editor

1. Go to your Supabase project dashboard
2. Click on **"SQL Editor"** in the left sidebar
3. Click **"New query"**

### Step 2: Execute Migration 001

1. Copy the entire content of `001_initial_schema.sql`
2. Paste it into the SQL Editor
3. Click **"Run"** (or press Ctrl+Enter)
4. Wait for success message: "Success. No rows returned"

### Step 3: Execute Migration 002

1. Copy the entire content of `002_indexes.sql`
2. Paste it into the SQL Editor
3. Click **"Run"**
4. Wait for success message

### Step 4: Verify Tables Created

Go to **"Table Editor"** in Supabase dashboard and verify you see:
- ✅ `team_members`
- ✅ `wallets`
- ✅ `launches`
- ✅ `launch_wallets`
- ✅ `pnl_snapshots`
- ✅ `team_stats`

## Important Notes

- **Order matters**: Execute migrations in order (001 then 002)
- **One-time setup**: These migrations create the schema. Don't run them multiple times.
- **Soft delete**: Tables use `deleted_at` for soft deletes (preserves history)
- **UUIDs**: All IDs are UUIDs (auto-generated)

## Troubleshooting

If you get errors:
- Make sure you're in the correct Supabase project
- Check that you have the right permissions
- Verify the SQL syntax is correct (copy-paste exactly)
