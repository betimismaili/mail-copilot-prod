import { env } from "@/lib/env";
import { GMAIL_SCOPES, GOOGLE_ACCOUNTS_BASE, GOOGLE_OAUTH_BASE } from "@/lib/constants";
import { OAuthTokens } from "@/types";
import { logger } from "@/lib/utils/logger";

/**
 * Generate the Google OAuth authorization URL
 */
export function getGoogleAuthUrl(state?: string): string {
  const params = new URLSearchParams({
    client_id: env.google.clientId,
    redirect_uri: env.google.redirectUri,
    response_type: "code",
    scope: GMAIL_SCOPES.join(" "),
    access_type: "offline", // Get refresh token
    prompt: "consent", // Force consent screen to ensure refresh token
    ...(state && { state }),
  });

  return `${GOOGLE_ACCOUNTS_BASE}/auth?${params.toString()}`;
}

/**
 * Exchange authorization code for access and refresh tokens
 */
export async function exchangeCodeForTokens(code: string): Promise<OAuthTokens> {
  const params = new URLSearchParams({
    code,
    client_id: env.google.clientId,
    client_secret: env.google.clientSecret,
    redirect_uri: env.google.redirectUri,
    grant_type: "authorization_code",
  });

  const response = await fetch(`${GOOGLE_OAUTH_BASE}/token`, {
    method: "POST",
    headers: {
      "Content-Type": "application/x-www-form-urlencoded",
    },
    body: params.toString(),
  });

  if (!response.ok) {
    const error = await response.text();
    logger.error("Failed to exchange code for tokens", new Error(error));
    throw new Error("Failed to obtain access tokens");
  }

  const tokens: OAuthTokens = await response.json();
  return tokens;
}

/**
 * Refresh an access token using a refresh token
 */
export async function refreshAccessToken(refreshToken: string): Promise<OAuthTokens> {
  const params = new URLSearchParams({
    client_id: env.google.clientId,
    client_secret: env.google.clientSecret,
    refresh_token: refreshToken,
    grant_type: "refresh_token",
  });

  const response = await fetch(`${GOOGLE_OAUTH_BASE}/token`, {
    method: "POST",
    headers: {
      "Content-Type": "application/x-www-form-urlencoded",
    },
    body: params.toString(),
  });

  if (!response.ok) {
    const error = await response.text();
    logger.error("Failed to refresh access token", new Error(error));
    throw new Error("Failed to refresh access token");
  }

  const tokens: OAuthTokens = await response.json();

  // Refresh token is not always returned, preserve the original
  if (!tokens.refresh_token) {
    tokens.refresh_token = refreshToken;
  }

  return tokens;
}

/**
 * Revoke a Google OAuth token
 */
export async function revokeToken(token: string): Promise<void> {
  const params = new URLSearchParams({ token });

  const response = await fetch(`${GOOGLE_OAUTH_BASE}/revoke`, {
    method: "POST",
    headers: {
      "Content-Type": "application/x-www-form-urlencoded",
    },
    body: params.toString(),
  });

  if (!response.ok) {
    logger.warn("Failed to revoke token", { status: response.status });
  }
}

/**
 * Get user info from Google
 */
export async function getGoogleUserInfo(accessToken: string): Promise<{
  email: string;
  name: string;
  picture?: string;
}> {
  const response = await fetch("https://www.googleapis.com/oauth2/v2/userinfo", {
    headers: {
      Authorization: `Bearer ${accessToken}`,
    },
  });

  if (!response.ok) {
    throw new Error("Failed to fetch user info");
  }

  return response.json();
}
