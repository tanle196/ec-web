"use client";

import NextError from "next/error";

// Fallback for requests that never matched a locale segment.
export default function GlobalNotFound() {
  return (
    <html lang="vi">
      <body>
        <NextError statusCode={404} />
      </body>
    </html>
  );
}
