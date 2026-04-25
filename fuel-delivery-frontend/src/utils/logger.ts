// src/utils/logger.ts
export function logError(error: unknown) {
  console.error(error);
  // later: send to Sentry
}
