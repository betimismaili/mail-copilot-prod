-- Mail Copilot Database Schema
-- Migration 002: Row-Level Security (RLS) Policies

-- =====================================================
-- ENABLE ROW LEVEL SECURITY
-- =====================================================
ALTER TABLE users ENABLE ROW LEVEL SECURITY;
ALTER TABLE categories ENABLE ROW LEVEL SECURITY;
ALTER TABLE emails ENABLE ROW LEVEL SECURITY;
ALTER TABLE drafts ENABLE ROW LEVEL SECURITY;

-- =====================================================
-- USERS TABLE POLICIES
-- =====================================================
-- Users can only read their own data
CREATE POLICY "Users can view own data"
  ON users
  FOR SELECT
  USING (id = auth.uid());

-- Users can update their own data
CREATE POLICY "Users can update own data"
  ON users
  FOR UPDATE
  USING (id = auth.uid());

-- Allow insert during user creation (handled by auth system)
CREATE POLICY "Users can insert own data"
  ON users
  FOR INSERT
  WITH CHECK (id = auth.uid());

-- =====================================================
-- CATEGORIES TABLE POLICIES
-- =====================================================
-- Users can only see their own categories
CREATE POLICY "Users can view own categories"
  ON categories
  FOR SELECT
  USING (user_id = auth.uid());

-- Users can insert their own categories
CREATE POLICY "Users can insert own categories"
  ON categories
  FOR INSERT
  WITH CHECK (user_id = auth.uid());

-- Users can update their own categories
CREATE POLICY "Users can update own categories"
  ON categories
  FOR UPDATE
  USING (user_id = auth.uid());

-- Users can delete their own categories
CREATE POLICY "Users can delete own categories"
  ON categories
  FOR DELETE
  USING (user_id = auth.uid());

-- =====================================================
-- EMAILS TABLE POLICIES
-- =====================================================
-- Users can only see their own emails
CREATE POLICY "Users can view own emails"
  ON emails
  FOR SELECT
  USING (user_id = auth.uid());

-- Users can insert their own emails
CREATE POLICY "Users can insert own emails"
  ON emails
  FOR INSERT
  WITH CHECK (user_id = auth.uid());

-- Users can update their own emails
CREATE POLICY "Users can update own emails"
  ON emails
  FOR UPDATE
  USING (user_id = auth.uid());

-- Users can delete their own emails
CREATE POLICY "Users can delete own emails"
  ON emails
  FOR DELETE
  USING (user_id = auth.uid());

-- =====================================================
-- DRAFTS TABLE POLICIES
-- =====================================================
-- Users can view drafts for their own emails
CREATE POLICY "Users can view own drafts"
  ON drafts
  FOR SELECT
  USING (
    EXISTS (
      SELECT 1 FROM emails
      WHERE emails.id = drafts.email_id
      AND emails.user_id = auth.uid()
    )
  );

-- Users can insert drafts for their own emails
CREATE POLICY "Users can insert own drafts"
  ON drafts
  FOR INSERT
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM emails
      WHERE emails.id = drafts.email_id
      AND emails.user_id = auth.uid()
    )
  );

-- Users can update drafts for their own emails
CREATE POLICY "Users can update own drafts"
  ON drafts
  FOR UPDATE
  USING (
    EXISTS (
      SELECT 1 FROM emails
      WHERE emails.id = drafts.email_id
      AND emails.user_id = auth.uid()
    )
  );

-- Users can delete drafts for their own emails
CREATE POLICY "Users can delete own drafts"
  ON drafts
  FOR DELETE
  USING (
    EXISTS (
      SELECT 1 FROM emails
      WHERE emails.id = drafts.email_id
      AND emails.user_id = auth.uid()
    )
  );

-- =====================================================
-- SERVICE ROLE POLICIES
-- =====================================================
-- Note: Service role (used by cron jobs) automatically bypasses RLS
-- No additional policies needed for service role access
