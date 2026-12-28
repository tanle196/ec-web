import type { Metadata } from "next";
import { getTranslations } from "next-intl/server";
import { SearchResults } from "./_components/search-results";

export async function generateMetadata({
  searchParams,
}: {
  searchParams: Promise<{ q?: string }>;
}): Promise<Metadata> {
  const { q } = await searchParams;
  const t = await getTranslations("search");
  return {
    title: q ? t("metaTitleQuery", { query: q }) : t("metaTitle"),
    description: q ? t("metaDescription", { query: q }) : undefined,
  };
}

export default async function SearchPage({
  searchParams,
}: {
  searchParams: Promise<{ q?: string }>;
}) {
  const { q = "" } = await searchParams;
  return (
    <div className="bg-cream min-h-screen">
      <SearchResults query={q} />
    </div>
  );
}
