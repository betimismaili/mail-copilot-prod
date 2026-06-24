-- Mail Copilot Database Schema
-- Migration 004: Fix Category Constraint

-- =====================================================
-- FIX: Remove incorrect unique constraint
-- =====================================================
-- The constraint unique_fallback_per_user was incorrectly defined as UNIQUE (user_id, is_fallback)
-- This prevents users from having multiple categories with is_fallback=false
-- We only need the partial unique index idx_categories_user_fallback which correctly
-- enforces only one is_fallback=TRUE per user

ALTER TABLE categories
DROP CONSTRAINT IF EXISTS unique_fallback_per_user;

-- The partial unique index (idx_categories_user_fallback) is sufficient
-- It enforces: only one category with is_fallback=TRUE per user
-- Users can have many categories with is_fallback=FALSE
