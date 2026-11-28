import { z } from "zod";

const schema = z.object({
  NEXT_PUBLIC_API_URL: z.url().transform((url) => url.replace(/\/+$/, "")),
  NEXT_PUBLIC_SITE_URL: z.url().default("http://localhost:3000"),
});

// Each NEXT_PUBLIC_* var must be referenced explicitly: Next.js only inlines
// static `process.env.NEXT_PUBLIC_X` accesses into the browser bundle.
const parsed = schema.safeParse({
  NEXT_PUBLIC_API_URL: process.env.NEXT_PUBLIC_API_URL,
  NEXT_PUBLIC_SITE_URL: process.env.NEXT_PUBLIC_SITE_URL,
});

if (!parsed.success) {
  throw new Error(
    `Invalid environment variables (see .env.example):\n${z.prettifyError(parsed.error)}`,
  );
}

export const env = parsed.data;
