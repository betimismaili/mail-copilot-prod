import { NextResponse } from "next/server";
import { deleteSession, getCurrentUserId } from "@/lib/auth/session";
import { deleteUserTokens, getAccessToken } from "@/lib/db/users";
import { revokeToken } from "@/lib/auth/google-oauth";
import { logger } from "@/lib/utils/logger";
import { env } from "@/lib/env";

/**
 * Sign out and revoke OAuth tokens
 * POST /api/auth/logout
 */
export async function POST() {
  try {
    const userId = await getCurrentUserId();

    if (userId) {
      // Get access token to revoke it
      const accessToken = await getAccessToken(userId);

      if (accessToken) {
        // Revoke token with Google (best effort)
        try {
          await revokeToken(accessToken);
          logger.info("Token revoked successfully", { userId });
        } catch (error) {
          logger.warn("Failed to revoke token with Google", error instanceof Error ? error : undefined);
          // Continue with logout even if revocation fails
        }
      }

      // Delete tokens from database
      await deleteUserTokens(userId);
      logger.info("User tokens deleted", { userId });
    }

    // Delete session cookie
    await deleteSession();

    return NextResponse.json({ success: true });
  } catch (error) {
    logger.error("Error during logout", error);
    // Still try to delete session even if other steps fail
    await deleteSession();
    return NextResponse.json(
      { error: "Logout failed partially" },
      { status: 500 }
    );
  }
}

/**
 * Alternative GET endpoint that redirects to home after logout
 */
export async function GET() {
  await POST();
  return NextResponse.redirect(new URL("/", env.app.url));
}
