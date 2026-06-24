import { NextRequest, NextResponse } from "next/server";
import { requireAuth } from "@/lib/auth/session";
import { processUserEmails } from "@/lib/ai/email-processor";
import { logger } from "@/lib/utils/logger";

/**
 * Manually trigger email processing for the current user
 * POST /api/emails/process
 */
export async function POST(request: NextRequest) {
  try {
    // Require authentication
    const session = await requireAuth();

    logger.info("Manual email processing triggered", {
      userId: session.userId,
      email: session.email,
    });

    // Process emails for this user
    const result = await processUserEmails(session.userId);

    return NextResponse.json({
      success: true,
      message: "Email processing completed",
      data: result,
    });
  } catch (error) {
    logger.error("Email processing failed", error);

    return NextResponse.json(
      {
        success: false,
        error: error instanceof Error ? error.message : "Email processing failed",
      },
      { status: 500 }
    );
  }
}
