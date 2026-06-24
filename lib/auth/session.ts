import { cookies } from "next/headers";
import { SignJWT, jwtVerify } from "jose";
import { env } from "@/lib/env";

const SESSION_COOKIE_NAME = "mail-copilot-session";
const SESSION_DURATION = 7 * 24 * 60 * 60; // 7 days in seconds

interface SessionData {
  userId: string;
  email: string;
  iat: number;
  exp: number;
}

/**
 * Get the secret key for JWT signing
 */
function getSecretKey(): Uint8Array {
  return new TextEncoder().encode(env.app.secret);
}

/**
 * Create a new session for a user
 */
export async function createSession(userId: string, email: string): Promise<void> {
  const token = await new SignJWT({ userId, email })
    .setProtectedHeader({ alg: "HS256" })
    .setIssuedAt()
    .setExpirationTime("7d")
    .sign(getSecretKey());

  (await cookies()).set(SESSION_COOKIE_NAME, token, {
    httpOnly: true,
    secure: env.isProduction,
    sameSite: "lax",
    maxAge: SESSION_DURATION,
    path: "/",
  });
}

/**
 * Get the current session
 */
export async function getSession(): Promise<SessionData | null> {
  const cookieStore = await cookies();
  const token = cookieStore.get(SESSION_COOKIE_NAME);

  if (!token) {
    return null;
  }

  try {
    const { payload } = await jwtVerify(token.value, getSecretKey());
    return payload as SessionData;
  } catch (error) {
    return null;
  }
}

/**
 * Get the current user ID from session
 */
export async function getCurrentUserId(): Promise<string | null> {
  const session = await getSession();
  return session?.userId || null;
}

/**
 * Require authentication - throws if not authenticated
 */
export async function requireAuth(): Promise<SessionData> {
  const session = await getSession();

  if (!session) {
    throw new Error("Authentication required");
  }

  return session;
}

/**
 * Delete the current session
 */
export async function deleteSession(): Promise<void> {
  (await cookies()).delete(SESSION_COOKIE_NAME);
}
