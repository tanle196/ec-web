/** The API answers 404 for missing, deleted and unpublished items. */
export function isNotFound(error: unknown) {
  return (error as { response?: Response } | null)?.response?.status === 404;
}

/**
 * For server-rendered pages: null when the API says the item doesn't exist.
 * Any other failure (rate limit, 5xx, network) is thrown so the page shows
 * error.tsx. A 404 there would tell visitors and search engines that a live
 * page is gone.
 */
export async function nullIfNotFound<T>(request: Promise<T>) {
  try {
    return await request;
  } catch (error) {
    if (isNotFound(error)) return null;
    // The API client throws plain result objects; React expects an Error.
    const status = (error as { response?: Response } | null)?.response?.status;
    throw new Error(`API request failed (${status ?? "no response"})`, {
      cause: (error as { error?: unknown } | null)?.error ?? error,
    });
  }
}
