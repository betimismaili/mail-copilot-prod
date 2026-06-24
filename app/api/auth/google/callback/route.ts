import { NextRequest, NextResponse } from "next/server";
import { exchangeCodeForTokens, getGoogleUserInfo } from "@/lib/auth/google-oauth";
import { upsertUser } from "@/lib/db/users";
import { createSession } from "@/lib/auth/session";
import { logger } from "@/lib/utils/logger";
import { env } from "@/lib/env";

/**
 * Handle Google OAuth callback
 * GET /api/auth/google/callback?code=...&state=...
 */
export async function GET(request: NextRequest) {
  const searchParams = request.nextUrl.searchParams;
  const code = searchParams.get("code");
  const error = searchParams.get("error");

  // Handle user denial or errors
  if (error || !code) {
    logger.warn("OAuth callback error or denial", { error });
    return NextResponse.redirect(
      new URL(`/?error=${error || "access_denied"}`, env.app.url)
    );
  }

  try {
    // Exchange authorization code for tokens
    logger.info("Exchanging code for tokens");
    const tokens = await exchangeCodeForTokens(code);

    if (!tokens.refresh_token) {
      logger.error("No refresh token received");
      return NextResponse.redirect(
        new URL("/?error=no_refresh_token", env.app.url)
      );
    }

    // Get user info from Google
    logger.info("Fetching user info");
    const userInfo = await getGoogleUserInfo(tokens.access_token);

    // Create or update user in database with encrypted tokens
    logger.info("Upserting user", { email: userInfo.email });
    const user = await upsertUser(
      userInfo.email,
      tokens.access_token,
      tokens.refresh_token
    );

    // Create session
    await createSession(user.id, user.email);

    logger.info("OAuth flow completed successfully", {
      userId: user.id,
      email: user.email,
    });

    // Redirect to dashboard
    return NextResponse.redirect(new URL("/dashboard", env.app.url));
  } catch (error) {
    logger.error("Error in OAuth callback", error);
    return NextResponse.redirect(
      new URL("/?error=authentication_failed", env.app.url)
    );
  }
}
