# Database Setup Guide

This guide walks you through setting up the Supabase PostgreSQL database for Mail Copilot.

## Prerequisites

- Supabase account (free tier works fine)
- Basic understanding of SQL

## Step 1: Create Supabase Project

1. Go to [https://supabase.com](https://supabase.com)
2. Sign in or create an account
3. Click **"New Project"**
4. Fill in project details:
   - **Name**: `mail-copilot` (or your preferred name)
   - **Database Password**: Generate a strong password and save it
   - **Region**: Choose closest to your location
   - **Pricing Plan**: Free tier is sufficient for development
5. Click **"Create new project"**
6. Wait 2-3 minutes for provisioning

## Step 2: Get API Credentials

1. In your Supabase project dashboard, go to **Settings** → **API**
2. Copy the following values to your `.env.local` file:
   - **Project URL** → `NEXT_PUBLIC_SUPABASE_URL`
   - **anon public** key → `NEXT_PUBLIC_SUPABASE_ANON_KEY`
   - **service_role** key → `SUPABASE_SERVICE_ROLE_KEY` (⚠️ Keep this secret!)

Your `.env.local` should look like:
```env
NEXT_PUBLIC_SUPABASE_URL=https://your-project.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...
SUPABASE_SERVICE_ROLE_KEY=eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...
```

## Step 3: Run Database Migrations

### Option A: Using Supabase SQL Editor (Recommended)

1. In Supabase dashboard, go to **SQL Editor**
2. Click **"New query"**
3. Run each migration in order:

#### Migration 1: Initial Schema

Copy the contents of `supabase/migrations/001_initial_schema.sql` and paste into the SQL editor, then click **"Run"**.

This creates:
- `users` table - Stores user info and encrypted OAuth tokens
- `categories` table - User-defined email categories
- `emails` table - Ingested emails from Gmail
- `drafts` table - AI-generated draft replies
- Indexes for performance
- Triggers for `updated_at` timestamps

**Verify**: You should see "Success. No rows returned" and the tables listed in **Table Editor**.

#### Migration 2: Row-Level Security

Copy the contents of `supabase/migrations/002_row_level_security.sql` and run it.

This enables:
- RLS on all tables
- Policies ensuring users can only access their own data
- Service role bypass for cron jobs

**Verify**: In **Table Editor**, click on any table → **Policies** tab. You should see multiple policies listed.

#### Migration 3: Seed Data (Optional)

Copy the contents of `supabase/migrations/003_seed_data.sql` and run it.

This creates:
- Function to generate default categories for new users
- Trigger to auto-create categories on user signup
- 5 pre-configured Dutch email categories

**Verify**: Run this query:
```sql
SELECT * FROM pg_proc WHERE proname = 'create_default_categories';
```
You should see the function listed.

### Option B: Using Supabase CLI (Advanced)

```bash
# Install Supabase CLI
npm install -g supabase

# Login
supabase login

# Link to your project
supabase link --project-ref your-project-ref

# Run migrations
supabase db push
```

## Step 4: Verify Setup

Run these verification queries in SQL Editor:

### Check all tables exist
```sql
SELECT table_name
FROM information_schema.tables
WHERE table_schema = 'public'
  AND table_type = 'BASE TABLE'
ORDER BY table_name;
```

**Expected output**: `categories`, `drafts`, `emails`, `users`

### Check RLS is enabled
```sql
SELECT tablename, rowsecurity
FROM pg_tables
WHERE schemaname = 'public';
```

**Expected output**: All tables should have `rowsecurity = true`

### Check indexes
```sql
SELECT indexname, tablename
FROM pg_indexes
WHERE schemaname = 'public'
ORDER BY tablename, indexname;
```

**Expected output**: Multiple indexes per table (15+ total)

### Test the default categories function
```sql
-- Create a test user ID
SELECT uuid_generate_v4() AS test_user_id;

-- Use the generated ID to test category creation
SELECT create_default_categories('your-test-uuid-here');

-- Verify categories were created
SELECT name, is_fallback
FROM categories
WHERE user_id = 'your-test-uuid-here';
```

**Expected output**: 5 categories (Viewing Request, Property Offer, Valuation Request, General Inquiry, Uncategorized)

## Step 5: Security Checklist

- [ ] RLS is enabled on all 4 tables
- [ ] Each table has SELECT, INSERT, UPDATE, DELETE policies
- [ ] Service role key is stored in `.env.local` (not committed to git)
- [ ] Anon key is safe to expose (used client-side)
- [ ] Database password is saved securely

## Database Schema Overview

### Entity Relationship Diagram

```
┌─────────────┐
│    users    │
│             │
│ • id (PK)   │──┐
│ • email     │  │
│ • tokens    │  │
└─────────────┘  │
                 │
       ┌─────────┴─────────┬──────────────────┐
       │                   │                  │
       ▼                   ▼                  ▼
┌─────────────┐      ┌──────────┐      ┌──────────┐
│ categories  │      │  emails  │      │  drafts  │
│             │      │          │      │          │
│ • id (PK)   │◄────┐│ • id (PK)│◄─────│• email_id│
│ • user_id   │     ││ • user_id│      │• category│
│ • name      │     ││ • gmail_ │      │• subject │
│ • template  │     │└──────────┘      │• body    │
└─────────────┘     │                  └──────────┘
                    │
                    └──────────────────┘
```

### Table Purposes

- **users**: Authentication and OAuth token storage
- **categories**: User-configured email classification rules
- **emails**: Fetched Gmail messages with processing status
- **drafts**: AI-generated replies awaiting user review

## Troubleshooting

### Error: "relation does not exist"
**Solution**: Make sure you ran migration 001 first.

### Error: "permission denied for table"
**Solution**: Check that RLS policies were created in migration 002.

### Categories not auto-created for new users
**Solution**: Verify migration 003 was run successfully and the trigger exists.

### Can't access data from client
**Solution**: Ensure you're using the anon key for client-side access and that RLS policies allow the operation.

### Service role queries fail
**Solution**: Service role should bypass RLS. Verify you're using `supabaseAdmin` client in server-side code.

## Next Steps

After database setup is complete:
1. ✅ Verify all migrations ran successfully
2. ✅ Confirm RLS is working
3. ➡️ Proceed to Gmail OAuth configuration
4. ➡️ Implement authentication flow

## Additional Resources

- [Supabase Row Level Security](https://supabase.com/docs/guides/auth/row-level-security)
- [PostgreSQL Triggers](https://www.postgresql.org/docs/current/triggers.html)
- [Database Indexes](https://supabase.com/docs/guides/database/postgres/indexes)
