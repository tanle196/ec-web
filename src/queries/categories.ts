import { useQuery } from "@tanstack/react-query";
import {
  categoriesControllerFindAll,
  categoriesControllerFindBySlug,
  categoriesControllerFindOne,
  categoriesControllerFindTree,
  type CategoryTreeNodeDto,
} from "@/api/main";
import { mainService } from "@/lib/api/client";

export const categoryKeys = {
  all: ["categories"] as const,
  list: () => [...categoryKeys.all, "list"] as const,
  tree: () => [...categoryKeys.all, "tree"] as const,
  detail: (id: string) => [...categoryKeys.all, "detail", id] as const,
  bySlug: (slug: string) => [...categoryKeys.all, "slug", slug] as const,
};

export function useCategories() {
  return useQuery({
    queryKey: categoryKeys.list(),
    queryFn: () => mainService.request(categoriesControllerFindAll)({}),
  });
}

export function useCategoryTree() {
  return useQuery({
    queryKey: categoryKeys.tree(),
    queryFn: () => mainService.request(categoriesControllerFindTree)({}),
    staleTime: 5 * 60 * 1000,
  });
}

/**
 * Categories without subcategories. Products belong to exactly one category,
 * and a parent's page doesn't list the products of its subcategories.
 */
export function getLeafCategories(
  tree: CategoryTreeNodeDto[],
): CategoryTreeNodeDto[] {
  return tree.flatMap((c) =>
    c.children?.length ? getLeafCategories(c.children) : [c],
  );
}

export function useCategory(id: string) {
  return useQuery({
    queryKey: categoryKeys.detail(id),
    queryFn: () =>
      mainService.request(categoriesControllerFindOne)({ path: { id } }),
    enabled: !!id,
  });
}

export function useCategoryBySlug(slug: string) {
  return useQuery({
    queryKey: categoryKeys.bySlug(slug),
    queryFn: () =>
      mainService.request(categoriesControllerFindBySlug)({
        path: { slug },
      }),
    enabled: !!slug,
  });
}
