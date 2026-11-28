import { createClient } from "@/api/main/client";
import { getCookie } from "@/lib/cookies";
import { ACCESS_TOKEN } from "@/constants/cookies";
import { env } from "@/lib/env";

const getToken = () => {
  const token = getCookie(ACCESS_TOKEN);
  if (!token) return undefined;

  // Token may be stored as a JSON-encoded string (e.g. `"abc"`) — unwrap if so
  if (token.startsWith('"') && token.endsWith('"')) {
    return token.slice(1, -1);
  }
  return token;
};

export const createApiClient = () => {
  const client = createClient({
    baseUrl: env.NEXT_PUBLIC_API_URL,
  });

  client.interceptors.request.use((request) => {
    const token = getToken();

    if (token) {
      request.headers.set("Authorization", `Bearer ${token}`);
    }

    return request;
  });

  return client;
};

const apiClient = createApiClient();

// eslint-disable-next-line @typescript-eslint/no-explicit-any
type ApiFn = (params: any) => Promise<any>;

const createService = (client: typeof apiClient) => ({
  request:
    <F extends ApiFn>(fn: F) =>
    async (
      ...[options]: Parameters<F>
    ): Promise<NonNullable<Awaited<ReturnType<F>>["data"]>> => {
      const res = await fn({
        ...options,
        client,
      });

      if (res.data) return res.data;
      throw res;
    },
  // For endpoints that answer 204 No Content: success has no body, so only
  // an `error` on the result means the call failed.
  requestVoid:
    <F extends ApiFn>(fn: F) =>
    async (...[options]: Parameters<F>): Promise<void> => {
      const res = await fn({
        ...options,
        client,
      });

      if (res.error) throw res;
    },
});

export const mainService = createService(apiClient);
