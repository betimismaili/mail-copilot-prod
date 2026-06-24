import { getAccessToken, updateUserTokens } from "@/lib/db/users";
import { refreshAccessToken } from "@/lib/auth/google-oauth";
import { logger } from "@/lib/utils/logger";
import { retry } from "@/lib/utils/retry";

/**
 * Gmail API base URL
 */
const GMAIL_API_BASE = "https://gmail.googleapis.com/gmail/v1";

/**
 * Gmail message interface (simplified)
 */
export interface GmailMessage {
  id: string;
  threadId: string;
  snippet: string;
  internalDate: string;
  payload: {
    headers: Array<{ name: string; value: string }>;
    parts?: Array<{
      mimeType: string;
      body: {
        data?: string;
        size: number;
      };
    }>;
    body?: {
      data?: string;
      size: number;
    };
  };
}

/**
 * Gmail list response
 */
interface GmailListResponse {
  messages?: Array<{ id: string; threadId: string }>;
  nextPageToken?: string;
  resultSizeEstimate: number;
}

/**
 * Get Gmail API headers with access token
 */
async function getGmailHeaders(userId: string): Promise<HeadersInit> {
  let accessToken = await getAccessToken(userId);

  if (!accessToken) {
    throw new Error("No access token found for user");
  }

  return {
    Authorization: `Bearer ${accessToken}`,
    Accept: "application/json",
  };
}

/**
 * Handle Gmail API errors and token refresh
 */
async function handleGmailApiError(
  error: any,
  userId: string,
  retryFn: () => Promise<any>
): Promise<any> {
  // If unauthorized, try to refresh the token
  if (error.status === 401) {
    logger.info("Access token expired, refreshing...", { userId });

    try {
      // Get refresh token and exchange for new access token
      const { getRefreshToken } = await import("@/lib/db/users");
      const refreshToken = await getRefreshToken(userId);

      if (!refreshToken) {
        throw new Error("No refresh token available");
      }

      const newTokens = await refreshAccessToken(refreshToken);
      await updateUserTokens(userId, newTokens.access_token, newTokens.refresh_token);

      logger.info("Token refreshed successfully", { userId });

      // Retry the original request with new token
      return await retryFn();
    } catch (refreshError) {
      logger.error("Failed to refresh token", refreshError, { userId });
      throw new Error("Authentication failed - please sign in again");
    }
  }

  throw error;
}

/**
 * Fetch list of message IDs from Gmail
 */
export async function listMessages(
  userId: string,
  options: {
    maxResults?: number;
    query?: string;
    pageToken?: string;
  } = {}
): Promise<GmailListResponse> {
  const { maxResults = 100, query, pageToken } = options;

  const params = new URLSearchParams({
    maxResults: maxResults.toString(),
    ...(query && { q: query }),
    ...(pageToken && { pageToken }),
  });

  const fetchMessages = async () => {
    const headers = await getGmailHeaders(userId);
    const response = await fetch(
      `${GMAIL_API_BASE}/users/me/messages?${params}`,
      { headers }
    );

    if (!response.ok) {
      const error: any = new Error(`Gmail API error: ${response.statusText}`);
      error.status = response.status;
      throw error;
    }

    return response.json();
  };

  try {
    return await retry(fetchMessages, { maxRetries: 3 });
  } catch (error: any) {
    return handleGmailApiError(error, userId, fetchMessages);
  }
}

/**
 * Fetch full message details from Gmail
 */
export async function getMessage(
  userId: string,
  messageId: string
): Promise<GmailMessage> {
  const fetchMessage = async () => {
    const headers = await getGmailHeaders(userId);
    const response = await fetch(
      `${GMAIL_API_BASE}/users/me/messages/${messageId}?format=full`,
      { headers }
    );

    if (!response.ok) {
      const error: any = new Error(`Gmail API error: ${response.statusText}`);
      error.status = response.status;
      throw error;
    }

    return response.json();
  };

  try {
    return await retry(fetchMessage, { maxRetries: 3 });
  } catch (error: any) {
    return handleGmailApiError(error, userId, fetchMessage);
  }
}

/**
 * Extract email body from Gmail message
 */
export function extractEmailBody(message: GmailMessage): {
  text: string;
  html?: string;
} {
  const parts = message.payload.parts || [];
  let textBody = "";
  let htmlBody = "";

  // Helper to decode base64url
  const decodeBase64 = (data: string): string => {
    try {
      // Convert base64url to base64
      const base64 = data.replace(/-/g, "+").replace(/_/g, "/");
      return Buffer.from(base64, "base64").toString("utf-8");
    } catch (error) {
      logger.error("Failed to decode base64 email body", error);
      return "";
    }
  };

  // Check if body is directly in payload
  if (message.payload.body?.data) {
    textBody = decodeBase64(message.payload.body.data);
  }

  // Check parts for text/plain and text/html
  for (const part of parts) {
    if (part.mimeType === "text/plain" && part.body.data) {
      textBody = decodeBase64(part.body.data);
    } else if (part.mimeType === "text/html" && part.body.data) {
      htmlBody = decodeBase64(part.body.data);
    }
  }

  return {
    text: textBody || message.snippet || "",
    html: htmlBody || undefined,
  };
}

/**
 * Extract header value from Gmail message
 */
export function getHeader(message: GmailMessage, headerName: string): string {
  const header = message.payload.headers.find(
    (h) => h.name.toLowerCase() === headerName.toLowerCase()
  );
  return header?.value || "";
}

/**
 * Create a draft in Gmail
 */
export async function createDraft(
  userId: string,
  options: {
    to: string;
    subject: string;
    body: string;
    threadId?: string;
  }
): Promise<{ id: string; message: { id: string; threadId: string } }> {
  const { to, subject, body, threadId } = options;

  // Create RFC 2822 formatted email
  const email = [
    `To: ${to}`,
    `Subject: ${subject}`,
    "Content-Type: text/plain; charset=utf-8",
    "",
    body,
  ].join("\r\n");

  // Encode to base64url
  const encodedEmail = Buffer.from(email)
    .toString("base64")
    .replace(/\+/g, "-")
    .replace(/\//g, "_")
    .replace(/=+$/, "");

  const createDraftRequest = async () => {
    const headers = await getGmailHeaders(userId);
    const response = await fetch(`${GMAIL_API_BASE}/users/me/drafts`, {
      method: "POST",
      headers: {
        ...headers,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        message: {
          raw: encodedEmail,
          ...(threadId && { threadId }),
        },
      }),
    });

    if (!response.ok) {
      const error: any = new Error(`Gmail API error: ${response.statusText}`);
      error.status = response.status;
      throw error;
    }

    return response.json();
  };

  try {
    return await retry(createDraftRequest, { maxRetries: 3 });
  } catch (error: any) {
    return handleGmailApiError(error, userId, createDraftRequest);
  }
}
