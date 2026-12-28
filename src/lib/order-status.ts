import { useTranslations } from "next-intl";
import type { OrderResponseDto } from "@/api/main";

export type OrderStatus = OrderResponseDto["status"];

function orderStatusKey(status: OrderStatus) {
  switch (status) {
    case "delivered":
      return "completed";
    case "cancelled":
    case "refunded":
    case "partially_refunded":
      return "canceled";
    default:
      return "inProgress";
  }
}

/** Returns a translator for the coarse status shown on order lists. */
export function useOrderStatusLabel() {
  const t = useTranslations("orderStatus");
  return (status: OrderStatus) => t(orderStatusKey(status));
}

export function orderStatusColor(status: OrderStatus) {
  switch (status) {
    case "delivered":
      return "text-success-500";
    case "cancelled":
    case "refunded":
    case "partially_refunded":
      return "text-danger-500";
    default:
      return "text-primary-500";
  }
}
