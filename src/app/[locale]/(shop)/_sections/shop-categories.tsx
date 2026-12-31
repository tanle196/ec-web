"use client";

import { Link } from "@/i18n/navigation";
import { Container } from "@/components/commons/container";
import { ProductImage } from "@/components/commons/product-image";
import {
  Carousel,
  CarouselContent,
  CarouselItem,
  CarouselNext,
  CarouselPrevious,
} from "@/components/ui/carousel";
import { getLeafCategories, useCategoryTree } from "@/queries/categories";
import { useTranslations } from "next-intl";

const ITEM_CLS = "basis-1/2 sm:basis-1/3 md:basis-1/4 lg:basis-1/6";
const ARROW_CLS =
  "h-12 w-12 border-0 bg-primary-500 text-white hover:bg-primary-600 hover:text-white disabled:hidden";

export function ShopCategories() {
  const t = useTranslations("home.shopCategories");
  const { data: tree, isPending } = useCategoryTree();
  const categories = getLeafCategories(tree ?? []);

  if (!isPending && categories.length === 0) return null;

  return (
    <section className="bg-white py-18">
      <Container>
        <h2 className="mb-10 text-center text-heading-1 font-semibold text-gray-900">
          {t("title")}
        </h2>

        {isPending ? (
          <div className="h-[238px] animate-pulse rounded-sm bg-gray-100" />
        ) : (
          <Carousel opts={{ align: "start" }}>
            <CarouselContent>
              {categories.map(({ id, name, slug, image }) => (
                <CarouselItem key={id} className={ITEM_CLS}>
                  <Link
                    href={`/categories/${slug}`}
                    className="flex h-full flex-col items-center gap-4 rounded-sm border border-gray-100 bg-white px-3 py-6 no-underline transition-shadow hover:shadow-card-md"
                  >
                    <div className="relative aspect-square w-full max-w-[148px]">
                      <ProductImage
                        // Typed as an object by the generator, but a string
                        src={typeof image === "string" ? image : ""}
                        alt=""
                        fill
                        className="object-contain"
                      />
                    </div>
                    <span className="text-center text-body-md leading-6 font-medium text-gray-900">
                      {name}
                    </span>
                  </Link>
                </CarouselItem>
              ))}
            </CarouselContent>
            <CarouselPrevious className={`${ARROW_CLS} -left-3 lg:-left-6`} />
            <CarouselNext className={`${ARROW_CLS} -right-3 lg:-right-6`} />
          </Carousel>
        )}
      </Container>
    </section>
  );
}
