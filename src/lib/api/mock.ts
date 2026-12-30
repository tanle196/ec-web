/**
 * Development only: answer an API URL with the response you want, to look at a
 * screen without having to create the data in the backend.
 *
 * In the browser console (or in client code):
 *
 *   mockUrl("/orders/me", { data: [], total: 0, page: 1, limit: 10 });
 *   mockUrl("/products/*", { message: "Not found" }, { status: 404 });
 *   mockUrl("/orders/checkout", { message: "Hết hàng" }, { method: "POST", status: 400 });
 *   mockUrl("/carts", { id: "c", items: [] }, { delay: 3000 });
 *   clearMocks("/orders/me"); // or clearMocks() for all of them
 *
 * Then reload: mocks stay in this tab until cleared or the tab is closed. Only
 * requests made in the browser are mocked, not those of Server Components.
 */
import { env } from "@/lib/env";

const STORAGE_KEY = "api-mocks";

interface MockOptions {
  /** Defaults to 200. */
  status?: number;
  /** Only answer this HTTP method; any method when left out. */
  method?: "GET" | "POST" | "PUT" | "PATCH" | "DELETE";
  /** Milliseconds to wait before answering, to look at loading states. */
  delay?: number;
}

interface Mock extends MockOptions {
  url: string;
  response: unknown;
}

function readMocks(): Mock[] {
  if (typeof window === "undefined") return [];
  try {
    return JSON.parse(sessionStorage.getItem(STORAGE_KEY) ?? "[]");
  } catch {
    return [];
  }
}

function writeMocks(mocks: Mock[]) {
  sessionStorage.setItem(STORAGE_KEY, JSON.stringify(mocks));
}

/**
 * Mocks an API path, e.g. "/orders/me". `*` matches one path segment. The query
 * string is ignored unless `url` has one. The latest matching mock wins.
 */
export function mockUrl(
  url: string,
  response: unknown,
  options: MockOptions = {},
) {
  if (typeof window === "undefined") return;
  const others = readMocks().filter(
    (m) => m.url !== url || m.method !== options.method,
  );
  writeMocks([{ ...options, url, response }, ...others]);
}

/** Removes the mocks of one URL, or all of them. */
export function clearMocks(url?: string) {
  if (typeof window === "undefined") return;
  writeMocks(url ? readMocks().filter((m) => m.url !== url) : []);
}

function matches(mock: Mock, request: Request) {
  if (mock.method && mock.method !== request.method) return false;
  if (!request.url.startsWith(env.NEXT_PUBLIC_API_URL)) return false;

  const target = request.url.slice(env.NEXT_PUBLIC_API_URL.length);
  const pattern = mock.url
    .replace(/[.+?^${}()|[\]\\]/g, "\\$&")
    .replaceAll("*", "[^/?]+");
  const query = mock.url.includes("?") ? "" : "(\\?.*)?";
  return new RegExp(`^${pattern}${query}$`).test(target);
}

/** `fetch` for the API client that answers mocked URLs itself. */
export const mockableFetch: typeof fetch = async (input, init) => {
  const request = new Request(input, init);
  const mock = readMocks().find((m) => matches(m, request));
  if (!mock) return fetch(request);

  console.info(`[mock] ${request.method} ${request.url}`, mock.response);
  if (mock.delay) await new Promise((done) => setTimeout(done, mock.delay));

  const status = mock.status ?? 200;
  // These statuses must not have a body, or `new Response` throws.
  if ([204, 205, 304].includes(status)) return new Response(null, { status });
  return Response.json(mock.response ?? null, { status });
};

if (process.env.NODE_ENV === "development" && typeof window !== "undefined") {
  Object.assign(window, { mockUrl, clearMocks });
}
