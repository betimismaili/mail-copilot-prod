-- Mail Copilot Database Schema
-- Migration 001: Initial schema creation

-- Enable UUID extension
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- Enable pgcrypto for encryption functions
CREATE EXTENSION IF NOT EXISTS "pgcrypto";

-- =====================================================
-- USERS TABLE
-- =====================================================
CREATE TABLE IF NOT EXISTS users (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  email TEXT NOT NULL UNIQUE,
  google_access_token TEXT, -- Will store encrypted tokens
  google_refresh_token TEXT, -- Will store encrypted tokens
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ
);

-- Index for faster lookups
CREATE INDEX IF NOT EXISTS idx_users_email ON users(email);

-- =====================================================
-- CATEGORIES TABLE
-- =====================================================
CREATE TABLE IF NOT EXISTS categories (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  name TEXT NOT NULL,
  description TEXT NOT NULL,
  prompt_template TEXT NOT NULL,
  is_fallback BOOLEAN NOT NULL DEFAULT FALSE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ,

  -- Ensure only one fallback category per user
  CONSTRAINT unique_fallback_per_user UNIQUE (user_id, is_fallback)
    DEFERRABLE INITIALLY DEFERRED
);

-- Partial unique index to enforce only one is_fallback=true per user
CREATE UNIQUE INDEX IF NOT EXISTS idx_categories_user_fallback
  ON categories(user_id)
  WHERE is_fallback = TRUE;

-- Index for faster user lookups
CREATE INDEX IF NOT EXISTS idx_categories_user_id ON categories(user_id);

-- =====================================================
-- EMAILS TABLE
-- =====================================================
CREATE TABLE IF NOT EXISTS emails (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  gmail_message_id TEXT NOT NULL,
  sender TEXT NOT NULL,
  sender_email TEXT NOT NULL,
  subject TEXT NOT NULL,
  body_snippet TEXT NOT NULL,
  body_text TEXT,
  received_at TIMESTAMPTZ NOT NULL,
  processed_at TIMESTAMPTZ,
  status TEXT NOT NULL DEFAULT 'pending' CHECK (status IN ('pending', 'processing', 'completed', 'failed')),
  error_message TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),

  -- Ensure idempotency: one email per gmail_message_id per user
  CONSTRAINT unique_gmail_message_per_user UNIQUE (user_id, gmail_message_id)
);

-- Indexes for performance
CREATE INDEX IF NOT EXISTS idx_emails_user_id ON emails(user_id);
CREATE INDEX IF NOT EXISTS idx_emails_gmail_message_id ON emails(gmail_message_id);
CREATE INDEX IF NOT EXISTS idx_emails_status ON emails(status);
CREATE INDEX IF NOT EXISTS idx_emails_processed_at ON emails(processed_at);
CREATE INDEX IF NOT EXISTS idx_emails_user_status ON emails(user_id, status);

-- =====================================================
-- DRAFTS TABLE
-- =====================================================
CREATE TABLE IF NOT EXISTS drafts (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  email_id UUID NOT NULL REFERENCES emails(id) ON DELETE CASCADE,
  category_id UUID NOT NULL REFERENCES categories(id) ON DELETE RESTRICT,
  subject TEXT NOT NULL,
  body TEXT NOT NULL,
  reasoning TEXT NOT NULL,
  approved_at TIMESTAMPTZ,
  gmail_draft_id TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ,

  -- One draft per email
  CONSTRAINT unique_draft_per_email UNIQUE (email_id)
);

-- Indexes for performance
CREATE INDEX IF NOT EXISTS idx_drafts_email_id ON drafts(email_id);
CREATE INDEX IF NOT EXISTS idx_drafts_category_id ON drafts(category_id);
CREATE INDEX IF NOT EXISTS idx_drafts_approved_at ON drafts(approved_at);

-- =====================================================
-- UPDATED_AT TRIGGER FUNCTION
-- =====================================================
-- Automatically update updated_at timestamp
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = NOW();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- Apply triggers to tables
CREATE TRIGGER update_users_updated_at
  BEFORE UPDATE ON users
  FOR EACH ROW
  EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_categories_updated_at
  BEFORE UPDATE ON categories
  FOR EACH ROW
  EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_drafts_updated_at
  BEFORE UPDATE ON drafts
  FOR EACH ROW
  EXECUTE FUNCTION update_updated_at_column();

-- =====================================================
-- COMMENTS FOR DOCUMENTATION
-- =====================================================
COMMENT ON TABLE users IS 'Stores user information and encrypted OAuth tokens';
COMMENT ON TABLE categories IS 'User-defined email categories with AI prompt templates';
COMMENT ON TABLE emails IS 'Ingested emails from Gmail';
COMMENT ON TABLE drafts IS 'AI-generated draft replies awaiting review';

COMMENT ON COLUMN users.google_access_token IS 'Encrypted Google OAuth access token';
COMMENT ON COLUMN users.google_refresh_token IS 'Encrypted Google OAuth refresh token';
COMMENT ON COLUMN categories.is_fallback IS 'Only one fallback category allowed per user';
COMMENT ON COLUMN emails.gmail_message_id IS 'Unique Gmail message identifier for idempotency';
COMMENT ON COLUMN emails.status IS 'Processing status: pending, processing, completed, failed';
COMMENT ON COLUMN drafts.reasoning IS 'AI explanation for category assignment';
