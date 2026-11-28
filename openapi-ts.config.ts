import { defineConfig } from "@hey-api/openapi-ts";
import { loadEnvConfig } from "@next/env";

// Load .env* files the same way Next.js does
loadEnvConfig(process.cwd());

const apiUrl = (
  process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:8000"
).replace(/\/+$/, "");

export default defineConfig({
  input: process.env.OPENAPI_URL ?? `${apiUrl}/docs-json`,
  output: {
    path: "./src/api/main",
  },
  plugins: [
    "@hey-api/client-fetch",
    "@hey-api/schemas",
    {
      dates: true,
      name: "@hey-api/transformers",
    },
    {
      enums: "javascript",
      name: "@hey-api/typescript",
    },
    {
      name: "@hey-api/sdk",
      transformer: true,
    },
  ],
});
