/**
 * Extracts the server's error message from a failed API call, or null when
 * the response carried none (callers fall back to a translated message).
 */
export function getErrorMessage(err: unknown): string | null {
  const body = (err as { error?: { message?: string | string[] } })?.error;
  const message = body?.message;
  if (Array.isArray(message)) return message.join(", ");
  if (typeof message === "string") return message;
  return null;
}
