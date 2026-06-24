import { NextRequest, NextResponse } from "next/server";
import { getGoogleAuthUrl } from "@/lib/auth/google-oauth";
import { logger } from "@/lib/utils/logger";

/**
 * Initiate Google OAuth flow
 * GET /api/auth/google
 */
export async function GET(request: NextRequest) {
  try {
    // Generate a random state for CSRF protection
    const state = crypto.randomUUID();

    // Get the authorization URL
    const authUrl = getGoogleAuthUrl(state);

    logger.info("Initiating OAuth flow", { state });

    // Redirect to Google's OAuth consent screen
    return NextResponse.redirect(authUrl);
  } catch (error) {
    logger.error("Error initiating OAuth flow", error);
    return NextResponse.json(
      { error: "Failed to initiate authentication" },
      { status: 500 }
    );
  }
}
