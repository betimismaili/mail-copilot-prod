import { logger } from "./logger";

/**
 * Retry configuration
 */
export interface RetryOptions {
  maxRetries: number;
  initialDelayMs: number;
  maxDelayMs: number;
  backoffMultiplier: number;
  onRetry?: (attempt: number, error: Error) => void;
}

const DEFAULT_RETRY_OPTIONS: RetryOptions = {
  maxRetries: 3,
  initialDelayMs: 1000,
  maxDelayMs: 10000,
  backoffMultiplier: 2,
};

/**
 * Sleep for specified milliseconds
 */
function sleep(ms: number): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

/**
 * Calculate exponential backoff delay
 */
function calculateDelay(
  attempt: number,
  options: RetryOptions
): number {
  const delay = options.initialDelayMs * Math.pow(options.backoffMultiplier, attempt - 1);
  return Math.min(delay, options.maxDelayMs);
}

/**
 * Retry a function with exponential backoff
 */
export async function retry<T>(
  fn: () => Promise<T>,
  options: Partial<RetryOptions> = {}
): Promise<T> {
  const opts = { ...DEFAULT_RETRY_OPTIONS, ...options };
  let lastError: Error;

  for (let attempt = 1; attempt <= opts.maxRetries + 1; attempt++) {
    try {
      return await fn();
    } catch (error) {
      lastError = error instanceof Error ? error : new Error(String(error));

      if (attempt > opts.maxRetries) {
        logger.error(`Max retries (${opts.maxRetries}) exceeded`, lastError);
        throw lastError;
      }

      const delay = calculateDelay(attempt, opts);

      logger.warn(
        `Attempt ${attempt} failed, retrying in ${delay}ms`,
        { error: lastError.message }
      );

      opts.onRetry?.(attempt, lastError);
      await sleep(delay);
    }
  }

  throw lastError!;
}

/**
 * Check if error is retryable (rate limit or timeout)
 */
export function isRetryableError(error: any): boolean {
  if (error.code === "ECONNRESET" || error.code === "ETIMEDOUT") {
    return true;
  }

  if (error.status === 429 || error.status === 503) {
    return true;
  }

  return false;
}
