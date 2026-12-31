import { useQueries, useQuery } from "@tanstack/react-query";
import {
  productsControllerFindAll,
  productsControllerFindOne,
  productReviewsControllerFindApproved,
} from "@/api/main";
import type {
  ProductResponseDto,
  ProductsControllerFindAllData,
} from "@/api/main";
import { mainService } from "@/lib/api/client";
import {
  useBrowsingHistoryStore,
  type ViewedItem,
} from "@/stores/browsing-history-store";

export const productKeys = {
  all: ["products"] as const,
  list: (params?: ProductsControllerFindAllData["query"]) =>
    [...productKeys.all, "list", params] as const,
  detail: (id: string) => [...productKeys.all, "detail", id] as const,
  reviews: (productId: string) =>
    [...productKeys.all, "reviews", productId] as const,
};

export function useProducts(params?: ProductsControllerFindAllData["query"]) {
  return useQuery({
    queryKey: productKeys.list(params),
    queryFn: () =>
      mainService.request(productsControllerFindAll)({ query: params }),
  });
}

/** Products marked as featured in the admin, for the home page. */
export function useFeaturedProducts() {
  return useProducts({ isFeatured: true, status: "published", limit: 8 });
}

export function useProduct(id: string) {
  return useQuery({
    queryKey: productKeys.detail(id),
    queryFn: () =>
      mainService.request(productsControllerFindOne)({ path: { id } }),
    enabled: !!id,
  });
}

export interface ViewedProduct extends ViewedItem {
  /** Undefined while loading. */
  product?: ProductResponseDto;
}

/** The API answers 404 for deleted and unpublished products. */
export function isNotFound(error: unknown) {
  return (error as { response?: Response } | null)?.response?.status === 404;
}

/** The latest viewed products, with their current name, image and price. */
export function useViewedProducts(limit: number) {
  const items = useBrowsingHistoryStore((s) => s.items);
  const shown = items.slice(0, limit);
  const results = useQueries({
    queries: shown.map(({ productId }) => ({
      queryKey: productKeys.detail(productId),
      queryFn: () =>
        mainService.request(productsControllerFindOne)({
          path: { id: productId },
        }),
      // One request per product, and the API limits requests per minute.
      staleTime: 5 * 60 * 1000,
      retry: (failures: number, error: unknown) =>
        !isNotFound(error) && failures < 1,
    })),
  });

  const views: ViewedProduct[] = shown.flatMap((item, i) =>
    results[i].isError ? [] : [{ ...item, product: results[i].data }],
  );

  return {
    views,
    total: items.length,
    /** Some products failed to load; ones that no longer exist don't count. */
    isError: results.some((r) => r.isError && !isNotFound(r.error)),
  };
}

export function useProductReviews(productId: string) {
  return useQuery({
    queryKey: productKeys.reviews(productId),
    queryFn: () =>
      mainService.request(productReviewsControllerFindApproved)({
        path: { productId },
      }),
    enabled: !!productId,
  });
}
