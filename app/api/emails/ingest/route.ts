import { NextRequest, NextResponse } from "next/server";
import { requireAuth } from "@/lib/auth/session";
import { ingestEmailsForUser } from "@/lib/gmail/ingestion";
import { logger } from "@/lib/utils/logger";

/**
 * Manually trigger email ingestion for the current user
 * POST /api/emails/ingest
 */
export async function POST(request: NextRequest) {
  try {
    // Require authentication
    const session = await requireAuth();

    logger.info("Manual email ingestion triggered", {
      userId: session.userId,
      email: session.email,
    });

    // Ingest emails for this user
    const result = await ingestEmailsForUser(session.userId, {
      maxResults: 50,
      query: "is:inbox is:unread category:primary",
    });

    return NextResponse.json({
      success: true,
      message: "Email ingestion completed",
      data: result,
    });
  } catch (error) {
    logger.error("Email ingestion failed", error);

    return NextResponse.json(
      {
        success: false,
        error: error instanceof Error ? error.message : "Email ingestion failed",
      },
      { status: 500 }
    );
  }
}
