import { supabaseAdmin } from "@/lib/supabase";
import { classifyEmail, generateDraft } from "./openai-client";
import { logger } from "@/lib/utils/logger";
import type { Email, Category, Draft } from "@/types";

/**
 * Process a single email: classify it and generate a draft
 */
export async function processEmail(emailId: string): Promise<{
  categoryId: string;
  draftId: string;
}> {
  try {
    logger.info("Processing email", { emailId });

    // Get the email
    const { data: email, error: emailError } = await supabaseAdmin
      .from("emails")
      .select("*")
      .eq("id", emailId)
      .single();

    if (emailError || !email) {
      throw new Error("Email not found");
    }

    // Mark email as processing
    await supabaseAdmin
      .from("emails")
      .update({ status: "processing" })
      .eq("id", emailId);

    // Get user's categories
    const { data: categories, error: categoriesError } = await supabaseAdmin
      .from("categories")
      .select("*")
      .eq("user_id", email.user_id)
      .order("is_fallback", { ascending: true }); // Non-fallback categories first

    if (categoriesError || !categories || categories.length === 0) {
      throw new Error("No categories found for user");
    }

    // Classify the email
    const classification = await classifyEmail(
      {
        from: `${email.sender} <${email.sender_email}>`,
        subject: email.subject,
        body: email.body_text || email.body_snippet,
      },
      categories.map((c) => ({
        id: c.id,
        name: c.name,
        description: c.description,
      }))
    );

    // Get the selected category by index (1-based)
    const selectedCategory = categories[classification.categoryIndex - 1];

    if (!selectedCategory) {
      throw new Error(`Selected category not found at index ${classification.categoryIndex}`);
    }

    logger.info("Email classified", {
      emailId,
      categoryId: selectedCategory.id,
      categoryName: selectedCategory.name,
      confidence: classification.confidence,
    });

    // Generate draft reply
    const draft = await generateDraft(
      {
        from: `${email.sender} <${email.sender_email}>`,
        senderName: email.sender,
        subject: email.subject,
        body: email.body_text || email.body_snippet,
      },
      {
        name: selectedCategory.name,
        promptTemplate: selectedCategory.prompt_template,
      }
    );

    logger.info("Draft generated", {
      emailId,
      subjectLength: draft.subject.length,
      bodyLength: draft.body.length,
    });

    // Save the draft
    const { data: savedDraft, error: draftError } = await supabaseAdmin
      .from("drafts")
      .insert({
        email_id: emailId,
        category_id: selectedCategory.id,
        subject: draft.subject,
        body: draft.body,
        reasoning: `${classification.reasoning}\n\nDraft approach: ${draft.reasoning}`,
      })
      .select()
      .single();

    if (draftError) {
      throw draftError;
    }

    // Mark email as completed
    await supabaseAdmin
      .from("emails")
      .update({
        status: "completed",
        processed_at: new Date().toISOString(),
      })
      .eq("id", emailId);

    logger.info("Email processed successfully", {
      emailId,
      categoryId: selectedCategory.id,
      draftId: savedDraft.id,
    });

    return {
      categoryId: selectedCategory.id,
      draftId: savedDraft.id,
    };
  } catch (error) {
    logger.error("Failed to process email", error, { emailId });

    // Mark email as failed
    await supabaseAdmin
      .from("emails")
      .update({
        status: "failed",
        error_message:
          error instanceof Error ? error.message : "Unknown error",
      })
      .eq("id", emailId);

    throw error;
  }
}

/**
 * Process all pending emails for a user
 */
export async function processUserEmails(userId: string): Promise<{
  processed: number;
  succeeded: number;
  failed: number;
}> {
  try {
    logger.info("Processing emails for user", { userId });

    // Get all pending emails
    const { data: emails, error } = await supabaseAdmin
      .from("emails")
      .select("id")
      .eq("user_id", userId)
      .eq("status", "pending")
      .order("received_at", { ascending: true })
      .limit(10); // Process max 10 at a time to avoid timeout

    if (error) {
      throw error;
    }

    if (!emails || emails.length === 0) {
      logger.info("No pending emails found", { userId });
      return { processed: 0, succeeded: 0, failed: 0 };
    }

    logger.info("Found pending emails", { userId, count: emails.length });

    let succeeded = 0;
    let failed = 0;

    // Process emails sequentially (to avoid rate limits)
    for (const email of emails) {
      try {
        await processEmail(email.id);
        succeeded++;
      } catch (error) {
        logger.error("Failed to process email", error, { emailId: email.id });
        failed++;
      }
    }

    logger.info("User emails processed", {
      userId,
      total: emails.length,
      succeeded,
      failed,
    });

    return {
      processed: emails.length,
      succeeded,
      failed,
    };
  } catch (error) {
    logger.error("Failed to process user emails", error, { userId });
    throw error;
  }
}

/**
 * Process pending emails for all users
 */
export async function processAllUserEmails(): Promise<{
  usersProcessed: number;
  totalProcessed: number;
  totalSucceeded: number;
  totalFailed: number;
}> {
  logger.info("Processing emails for all users");

  // Get all users with pending emails
  const { data: users, error } = await supabaseAdmin.rpc(
    "get_users_with_pending_emails"
  );

  if (error) {
    // If function doesn't exist, get all users
    const { getAllUsersWithTokens } = await import("@/lib/db/users");
    const allUsers = await getAllUsersWithTokens();

    let usersProcessed = 0;
    let totalProcessed = 0;
    let totalSucceeded = 0;
    let totalFailed = 0;

    for (const user of allUsers) {
      try {
        const result = await processUserEmails(user.id);
        if (result.processed > 0) {
          usersProcessed++;
          totalProcessed += result.processed;
          totalSucceeded += result.succeeded;
          totalFailed += result.failed;
        }
      } catch (error) {
        logger.error("Failed to process user", error, { userId: user.id });
      }
    }

    return { usersProcessed, totalProcessed, totalSucceeded, totalFailed };
  }

  // Process using the RPC result
  let usersProcessed = 0;
  let totalProcessed = 0;
  let totalSucceeded = 0;
  let totalFailed = 0;

  for (const user of users || []) {
    try {
      const result = await processUserEmails(user.id);
      usersProcessed++;
      totalProcessed += result.processed;
      totalSucceeded += result.succeeded;
      totalFailed += result.failed;
    } catch (error) {
      logger.error("Failed to process user", error, { userId: user.id });
    }
  }

  logger.info("All user emails processed", {
    usersProcessed,
    totalProcessed,
    totalSucceeded,
    totalFailed,
  });

  return { usersProcessed, totalProcessed, totalSucceeded, totalFailed };
}
