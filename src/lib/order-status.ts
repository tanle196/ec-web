import { useTranslations } from "next-intl";
import type { OrderResponseDto } from "@/api/main";

export type OrderStatus = OrderResponseDto["status"];

// Newer API statuses (completed, returned_to_sender, ...) are missing from the
// generated types, hence plain strings.
function orderStatusKey(status: string) {
  switch (status) {
    case "delivered":
    case "completed":
      return "completed";
    case "returned_to_sender":
    case "cancelled":
    case "refunded":
    case "partially_refunded":
      return "canceled";
    default:
      return "inProgress";
  }
}

export const isOrderCompleted = (status: string) =>
  orderStatusKey(status) === "completed";

export const isOrderInProgress = (status: string) =>
  orderStatusKey(status) === "inProgress";

/** Returns a translator for the coarse status shown on order lists. */
export function useOrderStatusLabel() {
  const t = useTranslations("orderStatus");
  return (status: OrderStatus) => t(orderStatusKey(status));
}

export function orderStatusColor(status: string) {
  switch (status) {
    case "delivered":
    case "completed":
      return "text-success-500";
    case "returned_to_sender":
    case "cancelled":
    case "refunded":
    case "partially_refunded":
      return "text-danger-500";
    default:
      return "text-primary-500";
  }
}
