-- Mail Copilot Database Schema
-- Migration 003: Seed Data (Optional - for testing)

-- This migration provides sample categories for testing
-- In production, categories will be created by users through the UI

-- =====================================================
-- SAMPLE CATEGORIES FUNCTION
-- =====================================================
-- Function to create default categories for a user
CREATE OR REPLACE FUNCTION create_default_categories(p_user_id UUID)
RETURNS void AS $$
BEGIN
  -- Only insert if user has no categories
  IF NOT EXISTS (SELECT 1 FROM categories WHERE user_id = p_user_id) THEN

    -- Viewing Request Category
    INSERT INTO categories (user_id, name, description, prompt_template, is_fallback)
    VALUES (
      p_user_id,
      'Viewing Request',
      'Emails requesting to view a property or schedule an appointment',
      'Compose a professional Dutch email response to {{senderName}} regarding their viewing request for the property mentioned in the subject: {{subject}}.

Confirm receipt of their request and suggest 2-3 available time slots within the next few days. Maintain a friendly, professional tone.',
      FALSE
    );

    -- Property Offer Category
    INSERT INTO categories (user_id, name, description, prompt_template, is_fallback)
    VALUES (
      p_user_id,
      'Property Offer',
      'Emails containing offers to purchase or rent a property',
      'Draft a professional Dutch response to {{senderName}} acknowledging their offer regarding {{subject}}.

Thank them for their interest and inform them that the offer will be reviewed and they will be contacted within 1-2 business days. Keep the tone formal and professional.',
      FALSE
    );

    -- Valuation Request Category
    INSERT INTO categories (user_id, name, description, prompt_template, is_fallback)
    VALUES (
      p_user_id,
      'Valuation Request',
      'Requests for property valuation or market assessment',
      'Write a Dutch email response to {{senderName}} regarding their valuation request for {{subject}}.

Explain that you would be happy to provide a free market valuation and suggest scheduling an appointment to view the property. Mention the typical timeline (1-2 weeks).',
      FALSE
    );

    -- General Inquiry Category
    INSERT INTO categories (user_id, name, description, prompt_template, is_fallback)
    VALUES (
      p_user_id,
      'General Inquiry',
      'General questions about properties, services, or the agency',
      'Respond to {{senderName}}''s inquiry about {{subject}} in professional Dutch.

Thank them for their interest and provide a helpful response based on the email content. Offer to schedule a call or meeting if needed.',
      FALSE
    );

    -- Uncategorized (Fallback) Category
    INSERT INTO categories (user_id, name, description, prompt_template, is_fallback)
    VALUES (
      p_user_id,
      'Uncategorized',
      'Emails that don''t clearly fit into other categories',
      'Draft a polite Dutch response to {{senderName}} regarding {{subject}}.

Acknowledge receipt of their email and let them know someone from the team will review it and respond appropriately within 1-2 business days.',
      TRUE
    );

  END IF;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- =====================================================
-- TRIGGER TO AUTO-CREATE CATEGORIES FOR NEW USERS
-- =====================================================
-- Automatically create default categories when a new user is created
CREATE OR REPLACE FUNCTION auto_create_default_categories()
RETURNS TRIGGER AS $$
BEGIN
  PERFORM create_default_categories(NEW.id);
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

CREATE TRIGGER trigger_auto_create_categories
  AFTER INSERT ON users
  FOR EACH ROW
  EXECUTE FUNCTION auto_create_default_categories();

-- =====================================================
-- COMMENTS
-- =====================================================
COMMENT ON FUNCTION create_default_categories IS 'Creates 5 default Dutch categories for a new user';
COMMENT ON FUNCTION auto_create_default_categories IS 'Trigger function to automatically create categories for new users';
