// The real root layout lives in app/[locale]/layout.tsx. This pass-through
// exists so app/not-found.tsx can render for requests outside any locale.
export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return children;
}
