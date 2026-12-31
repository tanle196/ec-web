"use client";

import { Link } from "@/i18n/navigation";
import { getLeafCategories, useCategoryTree } from "@/queries/categories";
import { useTranslations } from "next-intl";

const MAX_LINKS = 5;

/** Footer column with the store's categories. */
export function FooterCategories() {
  const t = useTranslations("footer");
  const { data: tree } = useCategoryTree();
  const categories = getLeafCategories(tree ?? []).slice(0, MAX_LINKS);

  if (categories.length === 0) return null;

  return (
    <div>
      <h3 className="mb-5 text-body-sm font-semibold tracking-widest text-white uppercase">
        {t("columns.categories")}
      </h3>
      <ul className="m-0 flex list-none flex-col gap-3 p-0">
        {categories.map(({ id, name, slug }) => (
          <li key={id}>
            <Link
              href={`/categories/${slug}`}
              className="text-body-sm text-gray-400 no-underline transition-colors hover:text-white"
            >
              {name}
            </Link>
          </li>
        ))}
      </ul>
    </div>
  );
}
