import { supabaseAdmin } from "@/lib/supabase";
import { listMessages, getMessage, extractEmailBody, getHeader } from "./client";
import { logger } from "@/lib/utils/logger";
import type { Email } from "@/types";

/**
 * Fetch and save new emails for a user
 */
export async function ingestEmailsForUser(
  userId: string,
  options: {
    maxResults?: number;
    query?: string;
  } = {}
): Promise<{ processed: number; saved: number; errors: number }> {
  const { maxResults = 50, query = "is:inbox is:unread category:primary" } = options;

  logger.info("Starting email ingestion", { userId, maxResults, query });

  let processed = 0;
  let saved = 0;
  let errors = 0;

  try {
    // Fetch list of message IDs
    const response = await listMessages(userId, { maxResults, query });

    if (!response.messages || response.messages.length === 0) {
      logger.info("No new messages found", { userId });
      return { processed: 0, saved: 0, errors: 0 };
    }

    logger.info("Fetched message IDs", {
      userId,
      count: response.messages.length,
    });

    // Process each message
    for (const { id: messageId } of response.messages) {
      try {
        processed++;

        // Check if email already exists
        const { data: existing } = await supabaseAdmin
          .from("emails")
          .select("id")
          .eq("user_id", userId)
          .eq("gmail_message_id", messageId)
          .single();

        if (existing) {
          logger.debug("Email already exists, skipping", { userId, messageId });
          continue;
        }

        // Fetch full message details
        const message = await getMessage(userId, messageId);

        // Extract email data
        const from = getHeader(message, "From");
        const subject = getHeader(message, "Subject");
        const date = getHeader(message, "Date");
        const { text: bodyText } = extractEmailBody(message);

        // Parse sender email and name
        const senderMatch = from.match(/(.+?)\s*<(.+?)>/) || [null, from, from];
        const senderName = senderMatch[1]?.trim() || "";
        const senderEmail = senderMatch[2]?.trim() || from;

        // Convert internal date to timestamp
        const receivedAt = new Date(parseInt(message.internalDate));

        // Save to database
        const { error } = await supabaseAdmin.from("emails").insert({
          user_id: userId,
          gmail_message_id: messageId,
          sender: senderName,
          sender_email: senderEmail,
          subject: subject || "(No subject)",
          body_snippet: message.snippet,
          body_text: bodyText,
          received_at: receivedAt.toISOString(),
          status: "pending",
        });

        if (error) {
          logger.error("Failed to save email", error, { userId, messageId });
          errors++;
        } else {
          logger.debug("Email saved successfully", { userId, messageId });
          saved++;
        }
      } catch (error) {
        logger.error("Error processing message", error, { userId, messageId });
        errors++;
      }
    }

    logger.info("Email ingestion completed", {
      userId,
      processed,
      saved,
      errors,
    });

    return { processed, saved, errors };
  } catch (error) {
    logger.error("Email ingestion failed", error, { userId });
    throw error;
  }
}

/**
 * Fetch and save emails for all users with valid tokens
 */
export async function ingestEmailsForAllUsers(): Promise<{
  usersProcessed: number;
  totalSaved: number;
  totalErrors: number;
}> {
  logger.info("Starting email ingestion for all users");

  // Get all users with refresh tokens
  const { getAllUsersWithTokens } = await import("@/lib/db/users");
  const users = await getAllUsersWithTokens();

  logger.info("Found users to process", { count: users.length });

  let usersProcessed = 0;
  let totalSaved = 0;
  let totalErrors = 0;

  for (const user of users) {
    try {
      logger.info("Processing user", { userId: user.id, email: user.email });

      const result = await ingestEmailsForUser(user.id, {
        maxResults: 50,
        query: "is:inbox is:unread category:primary",
      });

      usersProcessed++;
      totalSaved += result.saved;
      totalErrors += result.errors;

      logger.info("User processing completed", {
        userId: user.id,
        saved: result.saved,
        errors: result.errors,
      });
    } catch (error) {
      logger.error("Failed to process user", error, {
        userId: user.id,
        email: user.email,
      });
      totalErrors++;
    }
  }

  logger.info("Email ingestion completed for all users", {
    usersProcessed,
    totalSaved,
    totalErrors,
  });

  return { usersProcessed, totalSaved, totalErrors };
}
