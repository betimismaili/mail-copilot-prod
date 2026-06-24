import { NextRequest, NextResponse } from "next/server";
import { supabaseAdmin } from "@/lib/supabase";
import { ingestEmails } from "@/lib/gmail/ingest";
import { processEmailsWithAI } from "@/lib/ai/process";

export const maxDuration = 300; // 5 minutes max execution time
export const dynamic = "force-dynamic";

export async function GET(request: NextRequest) {
  try {
    // Verify the request is from Vercel Cron
    const authHeader = request.headers.get("authorization");
    if (authHeader !== `Bearer ${process.env.CRON_SECRET}`) {
      console.error("Unauthorized cron request");
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    console.log("[CRON] Starting email processing job...");

    // Fetch all active users with Gmail tokens
    const { data: users, error: usersError } = await supabaseAdmin
      .from("users")
      .select("id, email, gmail_access_token, gmail_refresh_token")
      .not("gmail_access_token", "is", null);

    if (usersError) {
      console.error("[CRON] Error fetching users:", usersError);
      return NextResponse.json(
        { error: "Failed to fetch users", details: usersError.message },
        { status: 500 }
      );
    }

    if (!users || users.length === 0) {
      console.log("[CRON] No users with Gmail tokens found");
      return NextResponse.json({
        success: true,
        message: "No users to process",
        usersProcessed: 0,
      });
    }

    console.log(`[CRON] Found ${users.length} users to process`);

    const results = {
      usersProcessed: 0,
      emailsIngested: 0,
      emailsProcessed: 0,
      draftsCreated: 0,
      errors: [] as string[],
    };

    // Process each user
    for (const user of users) {
      try {
        console.log(`[CRON] Processing user: ${user.email} (${user.id})`);

        // Step 1: Ingest new emails from Gmail
        const ingestResult = await ingestEmails(user.id);

        if (ingestResult.success) {
          results.emailsIngested += ingestResult.emailsIngested || 0;
          console.log(
            `[CRON] Ingested ${ingestResult.emailsIngested} emails for ${user.email}`
          );
        } else {
          console.error(
            `[CRON] Failed to ingest emails for ${user.email}:`,
            ingestResult.error
          );
          results.errors.push(
            `Ingest failed for ${user.email}: ${ingestResult.error}`
          );
        }

        // Step 2: Process unprocessed emails with AI
        const processResult = await processEmailsWithAI(user.id);

        if (processResult.success) {
          results.emailsProcessed += processResult.emailsProcessed || 0;
          results.draftsCreated += processResult.draftsCreated || 0;
          console.log(
            `[CRON] Processed ${processResult.emailsProcessed} emails, created ${processResult.draftsCreated} drafts for ${user.email}`
          );
        } else {
          console.error(
            `[CRON] Failed to process emails for ${user.email}:`,
            processResult.error
          );
          results.errors.push(
            `Processing failed for ${user.email}: ${processResult.error}`
          );
        }

        results.usersProcessed++;
      } catch (userError: any) {
        console.error(
          `[CRON] Error processing user ${user.email}:`,
          userError
        );
        results.errors.push(
          `User ${user.email} failed: ${userError.message || "Unknown error"}`
        );
      }
    }

    console.log("[CRON] Job completed:", results);

    return NextResponse.json({
      success: true,
      message: "Email processing completed",
      ...results,
      timestamp: new Date().toISOString(),
    });
  } catch (error: any) {
    console.error("[CRON] Fatal error:", error);
    return NextResponse.json(
      {
        error: "Fatal error during cron execution",
        details: error.message || "Unknown error",
      },
      { status: 500 }
    );
  }
}
