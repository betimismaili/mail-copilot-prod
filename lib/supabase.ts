import { createClient } from "@supabase/supabase-js";
import { env } from "./env";

/**
 * Supabase client for client-side operations (uses anon key with RLS)
 */
export const supabase = createClient(
  env.supabase.url,
  env.supabase.anonKey
);

/**
 * Supabase admin client for server-side operations (bypasses RLS)
 * WARNING: Only use in server components, API routes, or server actions
 */
export const supabaseAdmin = createClient(
  env.supabase.url,
  env.supabase.serviceRoleKey,
  {
    auth: {
      autoRefreshToken: false,
      persistSession: false,
    },
  }
);

/**
 * Type helper for database tables
 */
export type Database = {
  public: {
    Tables: {
      users: {
        Row: {
          id: string;
          email: string;
          google_access_token: string | null;
          google_refresh_token: string | null;
          created_at: string;
          updated_at: string | null;
        };
        Insert: {
          id?: string;
          email: string;
          google_access_token?: string | null;
          google_refresh_token?: string | null;
          created_at?: string;
          updated_at?: string | null;
        };
        Update: {
          id?: string;
          email?: string;
          google_access_token?: string | null;
          google_refresh_token?: string | null;
          created_at?: string;
          updated_at?: string | null;
        };
      };
      categories: {
        Row: {
          id: string;
          user_id: string;
          name: string;
          description: string;
          prompt_template: string;
          is_fallback: boolean;
          created_at: string;
          updated_at: string | null;
        };
        Insert: {
          id?: string;
          user_id: string;
          name: string;
          description: string;
          prompt_template: string;
          is_fallback?: boolean;
          created_at?: string;
          updated_at?: string | null;
        };
        Update: {
          id?: string;
          user_id?: string;
          name?: string;
          description?: string;
          prompt_template?: string;
          is_fallback?: boolean;
          created_at?: string;
          updated_at?: string | null;
        };
      };
      emails: {
        Row: {
          id: string;
          user_id: string;
          gmail_message_id: string;
          sender: string;
          sender_email: string;
          subject: string;
          body_snippet: string;
          body_text: string | null;
          received_at: string;
          processed_at: string | null;
          status: "pending" | "processing" | "completed" | "failed";
          error_message: string | null;
          created_at: string;
        };
        Insert: {
          id?: string;
          user_id: string;
          gmail_message_id: string;
          sender: string;
          sender_email: string;
          subject: string;
          body_snippet: string;
          body_text?: string | null;
          received_at: string;
          processed_at?: string | null;
          status?: "pending" | "processing" | "completed" | "failed";
          error_message?: string | null;
          created_at?: string;
        };
        Update: {
          id?: string;
          user_id?: string;
          gmail_message_id?: string;
          sender?: string;
          sender_email?: string;
          subject?: string;
          body_snippet?: string;
          body_text?: string | null;
          received_at?: string;
          processed_at?: string | null;
          status?: "pending" | "processing" | "completed" | "failed";
          error_message?: string | null;
          created_at?: string;
        };
      };
      drafts: {
        Row: {
          id: string;
          email_id: string;
          category_id: string;
          subject: string;
          body: string;
          reasoning: string;
          approved_at: string | null;
          gmail_draft_id: string | null;
          created_at: string;
          updated_at: string | null;
        };
        Insert: {
          id?: string;
          email_id: string;
          category_id: string;
          subject: string;
          body: string;
          reasoning: string;
          approved_at?: string | null;
          gmail_draft_id?: string | null;
          created_at?: string;
          updated_at?: string | null;
        };
        Update: {
          id?: string;
          email_id?: string;
          category_id?: string;
          subject?: string;
          body?: string;
          reasoning?: string;
          approved_at?: string | null;
          gmail_draft_id?: string | null;
          created_at?: string;
          updated_at?: string | null;
        };
      };
    };
  };
};
