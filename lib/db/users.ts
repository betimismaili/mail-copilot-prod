import { supabaseAdmin } from "@/lib/supabase";
import { encrypt, decrypt } from "@/lib/utils/encryption";
import { User } from "@/types";
import { logger } from "@/lib/utils/logger";

/**
 * Create or update a user with OAuth tokens
 */
export async function upsertUser(
  email: string,
  accessToken: string,
  refreshToken?: string
): Promise<User> {
  try {
    // Encrypt tokens before storing
    const encryptedAccessToken = encrypt(accessToken);
    const encryptedRefreshToken = refreshToken ? encrypt(refreshToken) : null;

    const { data, error } = await supabaseAdmin
      .from("users")
      .upsert(
        {
          email,
          google_access_token: encryptedAccessToken,
          ...(encryptedRefreshToken && { google_refresh_token: encryptedRefreshToken }),
          updated_at: new Date().toISOString(),
        },
        {
          onConflict: "email",
        }
      )
      .select()
      .single();

    if (error) {
      logger.error("Failed to upsert user", error);
      throw error;
    }

    return data;
  } catch (error) {
    logger.error("Error in upsertUser", error);
    throw error;
  }
}

/**
 * Get a user by ID
 */
export async function getUserById(userId: string): Promise<User | null> {
  const { data, error } = await supabaseAdmin
    .from("users")
    .select("*")
    .eq("id", userId)
    .single();

  if (error) {
    logger.error("Failed to get user by ID", error, { userId });
    return null;
  }

  return data;
}

/**
 * Get a user by email
 */
export async function getUserByEmail(email: string): Promise<User | null> {
  const { data, error } = await supabaseAdmin
    .from("users")
    .select("*")
    .eq("email", email)
    .single();

  if (error) {
    // Don't log error if user doesn't exist
    if (error.code !== "PGRST116") {
      logger.error("Failed to get user by email", error, { email });
    }
    return null;
  }

  return data;
}

/**
 * Get decrypted access token for a user
 */
export async function getAccessToken(userId: string): Promise<string | null> {
  const user = await getUserById(userId);

  if (!user?.google_access_token) {
    return null;
  }

  try {
    return decrypt(user.google_access_token);
  } catch (error) {
    logger.error("Failed to decrypt access token", error, { userId });
    return null;
  }
}

/**
 * Get decrypted refresh token for a user
 */
export async function getRefreshToken(userId: string): Promise<string | null> {
  const user = await getUserById(userId);

  if (!user?.google_refresh_token) {
    return null;
  }

  try {
    return decrypt(user.google_refresh_token);
  } catch (error) {
    logger.error("Failed to decrypt refresh token", error, { userId });
    return null;
  }
}

/**
 * Update user's OAuth tokens
 */
export async function updateUserTokens(
  userId: string,
  accessToken: string,
  refreshToken?: string
): Promise<void> {
  const encryptedAccessToken = encrypt(accessToken);
  const updates: any = {
    google_access_token: encryptedAccessToken,
    updated_at: new Date().toISOString(),
  };

  if (refreshToken) {
    updates.google_refresh_token = encrypt(refreshToken);
  }

  const { error } = await supabaseAdmin
    .from("users")
    .update(updates)
    .eq("id", userId);

  if (error) {
    logger.error("Failed to update user tokens", error, { userId });
    throw error;
  }
}

/**
 * Delete user's OAuth tokens (on sign out)
 */
export async function deleteUserTokens(userId: string): Promise<void> {
  const { error } = await supabaseAdmin
    .from("users")
    .update({
      google_access_token: null,
      google_refresh_token: null,
      updated_at: new Date().toISOString(),
    })
    .eq("id", userId);

  if (error) {
    logger.error("Failed to delete user tokens", error, { userId });
    throw error;
  }
}

/**
 * Get all users with valid tokens (for cron job)
 */
export async function getAllUsersWithTokens(): Promise<User[]> {
  const { data, error } = await supabaseAdmin
    .from("users")
    .select("*")
    .not("google_refresh_token", "is", null);

  if (error) {
    logger.error("Failed to get users with tokens", error);
    return [];
  }

  return data || [];
}
