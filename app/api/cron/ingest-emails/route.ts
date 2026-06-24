import { NextRequest, NextResponse } from "next/server";
import { ingestEmailsForAllUsers } from "@/lib/gmail/ingestion";
import { logger } from "@/lib/utils/logger";
import { getEnvVar } from "@/lib/env";

/**
 * Cron job to ingest emails for all users
 * GET /api/cron/ingest-emails
 *
 * This should be called by a cron service (Vercel Cron, GitHub Actions, etc.)
 * with an authorization header for security
 */
export async function GET(request: NextRequest) {
  try {
    // Verify cron secret for security
    const authHeader = request.headers.get("authorization");
    const cronSecret = getEnvVar("CRON_SECRET");

    if (authHeader !== `Bearer ${cronSecret}`) {
      logger.warn("Unauthorized cron request", {
        hasAuth: !!authHeader,
      });

      return NextResponse.json(
        { success: false, error: "Unauthorized" },
        { status: 401 }
      );
    }

    logger.info("Cron job started: email ingestion");

    // Ingest emails for all users
    const result = await ingestEmailsForAllUsers();

    logger.info("Cron job completed: email ingestion", result);

    return NextResponse.json({
      success: true,
      message: "Email ingestion completed",
      data: result,
    });
  } catch (error) {
    logger.error("Cron job failed: email ingestion", error);

    return NextResponse.json(
      {
        success: false,
        error: error instanceof Error ? error.message : "Cron job failed",
      },
      { status: 500 }
    );
  }
}

// For development: allow POST method without auth
export async function POST(request: NextRequest) {
  if (process.env.NODE_ENV !== "development") {
    return NextResponse.json(
      { success: false, error: "Not available in production" },
      { status: 403 }
    );
  }

  try {
    logger.info("Manual cron trigger (development only)");

    const result = await ingestEmailsForAllUsers();

    return NextResponse.json({
      success: true,
      message: "Email ingestion completed",
      data: result,
    });
  } catch (error) {
    logger.error("Manual cron trigger failed", error);

    return NextResponse.json(
      {
        success: false,
        error: error instanceof Error ? error.message : "Failed",
      },
      { status: 500 }
    );
  }
}
