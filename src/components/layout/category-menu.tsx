"use client";

import { useState } from "react";
import { ChevronDown, ChevronRight } from "lucide-react";
import { Link } from "@/i18n/navigation";
import Image from "next/image";
import { cn } from "@/lib/utils";
import { useTranslations } from "next-intl";
import { useFormatPrice } from "@/hooks/use-formatters";
import { useCategoryTree } from "@/queries/categories";
import { useProducts } from "@/queries/products";
import type { CategoryTreeNodeDto } from "@/api/main/types.gen";

function SubMenu({
  cat,
  onNavigate,
}: {
  cat: CategoryTreeNodeDto;
  onNavigate: () => void;
}) {
  const t = useTranslations("categoryMenu");
  const formatPrice = useFormatPrice();
  const { data, isLoading } = useProducts({
    category_id: cat.id,
    isFeatured: true,
    status: "published",
    limit: 3,
  });

  const products = data?.data ?? [];

  return (
    <div className="flex gap-5 border-l border-gray-100 p-5">
      {/* Sub-category list */}
      <ul className="flex w-41 shrink-0 flex-col">
        {cat.children!.map((child) => (
          <li key={child.id}>
            <Link
              href={`/categories/${child.slug}`}
              onClick={onNavigate}
              className="flex h-9 items-center rounded-sm px-4 text-body-sm text-gray-600 transition-colors hover:bg-gray-50 hover:text-gray-900"
            >
              {child.name}
            </Link>
          </li>
        ))}
      </ul>

      {/* Featured products */}
      <div className="flex w-78 shrink-0 flex-col gap-4">
        <h3 className="text-body-md font-semibold tracking-wide text-gray-900 uppercase">
          {t("featuredProducts")}
        </h3>
        <div className="flex flex-col gap-3">
          {isLoading
            ? Array.from({ length: 3 }).map((_, i) => (
                <div
                  key={i}
                  className="flex items-center gap-3 rounded-sm border border-gray-100 p-3"
                >
                  <div className="h-20 w-20 shrink-0 animate-pulse rounded-sm bg-gray-100" />
                  <div className="flex flex-1 flex-col gap-2">
                    <div className="h-3 w-full animate-pulse rounded bg-gray-100" />
                    <div className="h-3 w-1/2 animate-pulse rounded bg-gray-100" />
                  </div>
                </div>
              ))
            : products.map((product) => (
                <Link
                  key={product.id}
                  href={`/products/${product.slug}`}
                  onClick={onNavigate}
                  className="flex items-center gap-3 rounded-sm border border-gray-100 p-3 transition-colors hover:border-gray-200"
                >
                  <div className="relative h-20 w-20 shrink-0 overflow-hidden rounded-sm bg-gray-50">
                    <Image
                      src="/no-image.svg"
                      alt={product.name}
                      fill
                      className="object-contain"
                    />
                  </div>
                  <div className="flex flex-col gap-2">
                    <p className="line-clamp-2 text-body-sm leading-5 text-gray-900">
                      {product.name}
                    </p>
                    <span className="text-body-sm font-semibold text-secondary-500">
                      {formatPrice(product.basePrice)}
                    </span>
                  </div>
                </Link>
              ))}
          {!isLoading && products.length === 0 && (
            <p className="text-body-sm text-gray-400">
              {t("noFeaturedProducts")}
            </p>
          )}
        </div>
      </div>

      {/* Promo banner */}
      <div className="flex w-78 shrink-0 flex-col items-center justify-center gap-6 rounded-sm bg-warning-200 p-8">
        <div className="flex flex-col items-center gap-3 text-center">
          <div className="relative h-24 w-62">
            <Image
              src="/images/promo/earbuds.png"
              alt="Xiaomi Earbuds"
              fill
              className="object-contain"
            />
          </div>
          <div className="flex flex-col items-center gap-4">
            <div className="flex flex-col gap-2">
              <p className="text-[28px] leading-8 font-semibold text-gray-900">
                {t("promoDiscount", { percent: 21 })}
              </p>
              <p className="w-62 text-body-md text-gray-700">
                {t("promoText")}
              </p>
            </div>
            <div className="flex items-center gap-2">
              <span className="text-body-sm text-gray-700">
                {t("startingPrice")}
              </span>
              <span className="rounded-sm bg-white px-3 py-1.5 text-body-md font-semibold text-gray-900">
                {formatPrice(99)}
              </span>
            </div>
          </div>
        </div>
        <Link
          href={`/categories/${cat.slug}`}
          onClick={onNavigate}
          className="flex w-62 items-center justify-center gap-2 rounded-sm bg-primary-500 py-3 text-body-sm font-bold tracking-wide text-white uppercase transition-colors hover:bg-primary-600"
        >
          {t("shopNow")}
          <ChevronRight size={16} aria-hidden />
        </Link>
      </div>
    </div>
  );
}

export function CategoryMenu() {
  const [isOpen, setIsOpen] = useState(false);
  const [activeCat, setActiveCat] = useState<CategoryTreeNodeDto | null>(null);
  const { data: tree, isLoading } = useCategoryTree();
  const t = useTranslations("categoryMenu");

  const categories = tree ?? [];

  const closeMenu = () => {
    setIsOpen(false);
    setActiveCat(null);
  };

  return (
    <div
      className="relative"
      onMouseEnter={() => setIsOpen(true)}
      onMouseLeave={() => {
        setIsOpen(false);
        setActiveCat(null);
      }}
    >
      <button
        className="flex items-center gap-2 rounded-sm bg-primary-500 px-6 py-3.5 text-body-sm font-medium whitespace-nowrap text-white transition-colors hover:bg-primary-600"
        aria-haspopup="true"
        aria-expanded={isOpen}
      >
        {t("allCategory")}
        <ChevronDown
          size={16}
          aria-hidden
          className={cn(
            "transition-transform duration-200",
            isOpen && "rotate-180",
          )}
        />
      </button>

      {isOpen && (
        <div className="absolute top-full left-0 z-50 pt-1">
          <div className="flex border border-gray-100 bg-white shadow-[0_8px_40px_rgba(0,0,0,0.12)]">
            {/* Left panel: categories */}
            <ul className="w-60 shrink-0 py-3" role="menu">
              {isLoading
                ? Array.from({ length: 8 }).map((_, i) => (
                    <li key={i} className="flex h-9 items-center px-4">
                      <div className="h-3 w-3/4 animate-pulse rounded bg-gray-100" />
                    </li>
                  ))
                : categories.map((cat) => {
                    const hasChildren = (cat.children?.length ?? 0) > 0;
                    return (
                      <li key={cat.id} role="none">
                        <Link
                          href={`/categories/${cat.slug}`}
                          role="menuitem"
                          onClick={closeMenu}
                          onMouseEnter={() =>
                            setActiveCat(hasChildren ? cat : null)
                          }
                          className={cn(
                            "flex h-9 items-center justify-between px-4 text-body-sm transition-colors",
                            activeCat?.id === cat.id
                              ? "bg-gray-50 font-medium text-gray-900"
                              : "text-gray-600 hover:bg-gray-50 hover:text-gray-900",
                          )}
                        >
                          {cat.name}
                          {hasChildren && (
                            <ChevronRight size={12} aria-hidden />
                          )}
                        </Link>
                      </li>
                    );
                  })}
            </ul>

            {/* Right panel: sub-menu */}
            {activeCat && (activeCat.children?.length ?? 0) > 0 && (
              <SubMenu cat={activeCat} onNavigate={closeMenu} />
            )}
          </div>
        </div>
      )}
    </div>
  );
}
