// Environment variable validation and type-safe access

function getEnvVar(key: string, required: boolean = true): string {
  const value = process.env[key];

  if (required && !value) {
    throw new Error(`Missing required environment variable: ${key}`);
  }

  return value || "";
}

export const env = {
  // Supabase
  supabase: {
    url: getEnvVar("NEXT_PUBLIC_SUPABASE_URL"),
    anonKey: getEnvVar("NEXT_PUBLIC_SUPABASE_ANON_KEY"),
    serviceRoleKey: getEnvVar("SUPABASE_SERVICE_ROLE_KEY"),
  },

  // Google OAuth
  google: {
    clientId: getEnvVar("GOOGLE_CLIENT_ID"),
    clientSecret: getEnvVar("GOOGLE_CLIENT_SECRET"),
    redirectUri: getEnvVar("GOOGLE_REDIRECT_URI"),
  },

  // AI Provider (at least one required)
  ai: {
    openaiApiKey: getEnvVar("OPENAI_API_KEY", false),
    anthropicApiKey: getEnvVar("ANTHROPIC_API_KEY", false),
  },

  // App
  app: {
    url: getEnvVar("NEXTAUTH_URL"),
    secret: getEnvVar("NEXTAUTH_SECRET"),
    encryptionKey: getEnvVar("ENCRYPTION_KEY"),
  },

  // Node environment
  nodeEnv: process.env.NODE_ENV || "development",
  isDevelopment: process.env.NODE_ENV === "development",
  isProduction: process.env.NODE_ENV === "production",
};

// Validate that at least one AI provider is configured
if (!env.ai.openaiApiKey && !env.ai.anthropicApiKey) {
  throw new Error("At least one AI provider API key must be configured (OPENAI_API_KEY or ANTHROPIC_API_KEY)");
}

// Export individual validators for use in specific modules
export function requireOpenAI() {
  if (!env.ai.openaiApiKey) {
    throw new Error("OpenAI API key is required but not configured");
  }
  return env.ai.openaiApiKey;
}

export function requireAnthropic() {
  if (!env.ai.anthropicApiKey) {
    throw new Error("Anthropic API key is required but not configured");
  }
  return env.ai.anthropicApiKey;
}
