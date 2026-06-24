// Database types
export interface User {
  id: string;
  email: string;
  google_access_token?: string;
  google_refresh_token?: string;
  created_at: string;
  updated_at?: string;
}

export interface Category {
  id: string;
  user_id: string;
  name: string;
  description: string;
  prompt_template: string;
  is_fallback: boolean;
  created_at: string;
  updated_at?: string;
}

export interface Email {
  id: string;
  user_id: string;
  gmail_message_id: string;
  sender: string;
  sender_email: string;
  subject: string;
  body_snippet: string;
  body_text?: string;
  received_at: string;
  processed_at?: string;
  status: "pending" | "processing" | "completed" | "failed";
  error_message?: string;
  created_at: string;
}

export interface Draft {
  id: string;
  email_id: string;
  category_id: string;
  subject: string;
  body: string;
  reasoning: string;
  approved_at?: string;
  gmail_draft_id?: string;
  created_at: string;
  updated_at?: string;
}

// Extended types with relations
export interface DraftWithRelations extends Draft {
  email: Email;
  category: Category;
}

export interface EmailWithDraft extends Email {
  draft?: Draft;
}

// AI Classification types
export interface AIClassificationResult {
  category: string;
  draftSubject: string;
  draftBody: string;
  reasoning: string;
}

// Gmail API types
export interface GmailMessage {
  id: string;
  threadId: string;
  labelIds: string[];
  snippet: string;
  payload: {
    headers: Array<{
      name: string;
      value: string;
    }>;
    body: {
      data?: string;
      size: number;
    };
    parts?: Array<{
      mimeType: string;
      body: {
        data?: string;
        size: number;
      };
    }>;
  };
  internalDate: string;
}

export interface GmailDraft {
  id: string;
  message: {
    id: string;
    threadId: string;
  };
}

// OAuth types
export interface OAuthTokens {
  access_token: string;
  refresh_token?: string;
  expires_in: number;
  token_type: string;
  scope: string;
}

// Form types
export interface CategoryFormData {
  name: string;
  description: string;
  prompt_template: string;
  is_fallback: boolean;
}

export interface DraftEditFormData {
  subject: string;
  body: string;
}

// API Response types
export interface ApiResponse<T = any> {
  success: boolean;
  data?: T;
  error?: string;
}

export interface PaginatedResponse<T> {
  data: T[];
  total: number;
  page: number;
  pageSize: number;
  hasMore: boolean;
}
