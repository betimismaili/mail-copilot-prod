# Supabase Setup - Step by Step Walkthrough

## Overview
Supabase is your database. It stores users, categories, emails, and drafts.

**Time needed**: ~10 minutes
**Cost**: FREE (forever, for this project size)

---

## Step 1: Create Supabase Account

1. Go to **https://supabase.com**
2. Click **"Start your project"** (top right)
3. Sign up with GitHub (recommended) or email
4. Verify your email if needed

---

## Step 2: Create New Project

1. After logging in, click **"New project"**
2. Fill in the form:
   - **Name**: `mail-copilot` (or anything you like)
   - **Database Password**: Click the **"Generate a password"** button
     - ⚠️ **IMPORTANT**: Click the **copy icon** to save this password somewhere safe!
     - You'll need it if you ever want to connect directly to the database
   - **Region**: Choose the closest one to you (e.g., "West EU" if you're in Europe)
   - **Pricing Plan**: Select **"Free"** (it's perfect for this project)

3. Click **"Create new project"**
4. Wait ~2 minutes while Supabase sets up your database
   - You'll see a loading screen with "Setting up your project..."

---

## Step 3: Get Your API Credentials

Once your project is ready:

1. In the left sidebar, click **"Settings"** (gear icon at the bottom)
2. Click **"API"** in the settings menu
3. You'll see a section called **"Project API keys"**

**Copy these 3 values** (you'll paste them into `.env.local`):

### A) Project URL
- Look for: **"Project URL"**
- It looks like: `https://abcdefghijklmno.supabase.co`
- Copy this entire URL

### B) Anon Key (Public)
- Look for: **"anon public"**
- It's a long string starting with `eyJ...`
- Click the **copy icon** next to it

### C) Service Role Key (Secret)
- Look for: **"service_role secret"**
- ⚠️ **Keep this secret!** Never commit it to GitHub
- Click the **copy icon** next to it

---

## Step 4: Add Credentials to .env.local

1. Open your project in VS Code (or your editor)
2. Open the file `.env.local` (in the root folder)
3. Replace these lines with your actual values:

```env
NEXT_PUBLIC_SUPABASE_URL=https://abcdefghijklmno.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=eyJhbGc...your-long-anon-key
SUPABASE_SERVICE_ROLE_KEY=eyJhbGc...your-long-service-role-key
```

4. **Save the file** (Cmd+S or Ctrl+S)

---

## Step 5: Run Database Migrations (Create Tables)

Now we need to create the database tables. We'll use Supabase's SQL Editor.

### A) Open SQL Editor

1. In Supabase dashboard, click **"SQL Editor"** in the left sidebar
2. Click **"New query"** button

### B) Run Migration 1 - Initial Schema

1. Open the file `supabase/migrations/001_initial_schema.sql` in your project
2. **Copy ALL the contents** (Cmd+A, then Cmd+C)
3. Go back to Supabase SQL Editor
4. **Paste** the SQL into the editor
5. Click **"Run"** (or press Cmd+Enter)
6. You should see: ✅ **"Success. No rows returned"**

**What this created:**
- `users` table (stores user emails and encrypted OAuth tokens)
- `categories` table (email categories like "Viewing Request")
- `emails` table (emails fetched from Gmail)
- `drafts` table (AI-generated draft replies)

### C) Run Migration 2 - Row Level Security

1. Click **"New query"** again
2. Open `supabase/migrations/002_row_level_security.sql`
3. **Copy all contents** and paste into SQL Editor
4. Click **"Run"**
5. You should see: ✅ **"Success. No rows returned"**

**What this did:**
- Enabled security so users can only see their own data
- Created policies for each table

### D) Run Migration 3 - Seed Data (Default Categories)

1. Click **"New query"** again
2. Open `supabase/migrations/003_seed_data.sql`
3. **Copy all contents** and paste into SQL Editor
4. Click **"Run"**
5. You should see: ✅ **"Success. No rows returned"**

**What this did:**
- Created a function to auto-generate 5 default Dutch categories for new users
- Set up a trigger so new users automatically get categories

---

## Step 6: Verify Everything Worked

Let's check that the tables were created:

1. In Supabase dashboard, click **"Table Editor"** (in left sidebar)
2. You should see 4 tables:
   - ✅ `users`
   - ✅ `categories`
   - ✅ `emails`
   - ✅ `drafts`

If you see all 4 tables, **you're done!** 🎉

---

## ✅ Supabase Setup Complete!

Your database is ready. Here's what you have:

- ✅ Database URL and API keys in `.env.local`
- ✅ All tables created with proper security
- ✅ Default categories that auto-create for new users

---

## 🐛 Troubleshooting

### "Success. No rows returned" - Is this an error?
**No!** This is actually success. It means the SQL ran correctly but didn't return any data (which is expected for CREATE TABLE statements).

### I see "relation already exists" error
**This is fine.** It means you already ran that migration. Just skip to the next one.

### Tables aren't showing up in Table Editor
**Solution**: Refresh the page or click "Refresh" in the Table Editor. Sometimes it takes a few seconds.

### I lost my service_role key
**Solution**: Go to Settings → API and copy it again. You can access it anytime from there.

---

## Next Step

Continue to **Google OAuth Setup** →
