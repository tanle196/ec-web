import { useMutation, useQuery } from "@tanstack/react-query";
import {
  wishlistsControllerAddProduct,
  authControllerActive,
  authControllerLogin,
  authControllerRegister,
  authControllerForgotPassword,
  usersControllerGetProfile,
  cartsControllerAddItem,
} from "@/api/main";
import type {
  ActiveDto,
  LoginDto,
  RegisterDto,
  ForgotPasswordDto,
} from "@/api/main";
import { mainService } from "@/lib/api/client";
import { setCookie, getCookie } from "@/lib/cookies";
import { ACCESS_TOKEN, REFRESH_TOKEN } from "@/constants/cookies";
import { useAuthStore } from "@/stores/auth-store";
import { useGuestCartStore } from "@/stores/guest-cart-store";
import { useWishlistStore } from "@/stores/wishlist-store";
import { queryClient } from "@/lib/query/client";
import { cartKeys } from "@/queries/cart";
import { wishlistKeys } from "@/queries/wishlist";

export const PROFILE_QUERY_KEY = ["profile"] as const;

export function useGetProfile() {
  return useQuery({
    queryKey: PROFILE_QUERY_KEY,
    queryFn: () => mainService.request(usersControllerGetProfile)(),
    enabled: !!getCookie(ACCESS_TOKEN),
    staleTime: Infinity,
  });
}

export function useLogin() {
  const setUser = useAuthStore((s) => s.setUser);
  return useMutation({
    mutationFn: (body: LoginDto) =>
      mainService.request(authControllerLogin)({ body }),
    onSuccess: async (data) => {
      setCookie(ACCESS_TOKEN, data.accessToken);
      setCookie(REFRESH_TOKEN, data.refreshToken);
      const profile = await queryClient.fetchQuery({
        queryKey: PROFILE_QUERY_KEY,
        queryFn: () => mainService.request(usersControllerGetProfile)(),
      });
      setUser(profile);

      const savedIds = useWishlistStore.getState().productIds;
      if (savedIds.length > 0) {
        const results = await Promise.allSettled(
          savedIds.map((product_id) =>
            mainService.request(wishlistsControllerAddProduct)({
              body: { product_id },
            }),
          ),
        );
        // Forget what is in the account now, already was, or is no longer
        // sold; keep the rest for the next sign-in.
        const { removeProduct } = useWishlistStore.getState();
        results.forEach((result, i) => {
          const isDone =
            result.status === "fulfilled" ||
            [404, 409].includes(result.reason?.response?.status);
          if (isDone) removeProduct(savedIds[i]);
        });
        queryClient.invalidateQueries({ queryKey: wishlistKeys.all });
      }

      const guestItems = useGuestCartStore.getState().items;
      if (guestItems.length > 0) {
        const { removeItem } = useGuestCartStore.getState();
        for (const item of guestItems) {
          try {
            await mainService.request(cartsControllerAddItem)({
              body: { variant_id: item.variantId, quantity: item.quantity },
            });
          } catch (error) {
            // Drop what can no longer be bought; keep the rest for the next
            // sign-in. Neither may fail this one.
            const { response } = error as { response?: Response };
            if (![404, 422].includes(response?.status ?? 0)) continue;
          }
          removeItem(item.variantId);
        }
        queryClient.invalidateQueries({ queryKey: cartKeys.all });
      }
    },
  });
}

export function useRegister() {
  return useMutation({
    mutationFn: (body: RegisterDto) =>
      mainService.request(authControllerRegister)({ body }),
  });
}

export function useVerifyEmail() {
  return useMutation({
    mutationFn: (body: ActiveDto) =>
      mainService.request(authControllerActive)({ body }),
  });
}

export function useForgotPassword() {
  return useMutation({
    mutationFn: (body: ForgotPasswordDto) =>
      mainService.request(authControllerForgotPassword)({ body }),
  });
}
