// Gmail API Scopes
export const GMAIL_SCOPES = [
  "https://www.googleapis.com/auth/gmail.readonly",
  "https://www.googleapis.com/auth/gmail.modify",
  "https://www.googleapis.com/auth/userinfo.email",
  "https://www.googleapis.com/auth/userinfo.profile",
];

// Gmail API endpoints
export const GMAIL_API_BASE = "https://gmail.googleapis.com/gmail/v1";
export const GOOGLE_OAUTH_BASE = "https://oauth2.googleapis.com";
export const GOOGLE_ACCOUNTS_BASE = "https://accounts.google.com/o/oauth2/v2";

// Email processing status
export const EMAIL_STATUS = {
  PENDING: "pending",
  PROCESSING: "processing",
  COMPLETED: "completed",
  FAILED: "failed",
} as const;

// Default category templates
export const DEFAULT_CATEGORIES = [
  {
    name: "Viewing Request",
    description: "Emails requesting to view a property or schedule an appointment",
    prompt_template: `Compose a professional Dutch email response to {{senderName}} regarding their viewing request for the property mentioned in the subject: {{subject}}.

Confirm receipt of their request and suggest 2-3 available time slots within the next few days. Maintain a friendly, professional tone.`,
    is_fallback: false,
  },
  {
    name: "Property Offer",
    description: "Emails containing offers to purchase or rent a property",
    prompt_template: `Draft a professional Dutch response to {{senderName}} acknowledging their offer regarding {{subject}}.

Thank them for their interest and inform them that the offer will be reviewed and they will be contacted within 1-2 business days. Keep the tone formal and professional.`,
    is_fallback: false,
  },
  {
    name: "Valuation Request",
    description: "Requests for property valuation or market assessment",
    prompt_template: `Write a Dutch email response to {{senderName}} regarding their valuation request for {{subject}}.

Explain that you would be happy to provide a free market valuation and suggest scheduling an appointment to view the property. Mention the typical timeline (1-2 weeks).`,
    is_fallback: false,
  },
  {
    name: "General Inquiry",
    description: "General questions about properties, services, or the agency",
    prompt_template: `Respond to {{senderName}}'s inquiry about {{subject}} in professional Dutch.

Thank them for their interest and provide a helpful response based on the email content. Offer to schedule a call or meeting if needed.`,
    is_fallback: false,
  },
  {
    name: "Uncategorized",
    description: "Emails that don't clearly fit into other categories",
    prompt_template: `Draft a polite Dutch response to {{senderName}} regarding {{subject}}.

Acknowledge receipt of their email and let them know someone from the team will review it and respond appropriately within 1-2 business days.`,
    is_fallback: true,
  },
];

// Email batch processing settings
export const BATCH_SIZE = 50;
export const CRON_INTERVAL_MINUTES = 5;

// LLM settings
export const LLM_MAX_RETRIES = 3;
export const LLM_TIMEOUT_MS = 30000;

// Template variable regex
export const TEMPLATE_VARIABLE_REGEX = /\{\{(\w+)\}\}/g;
