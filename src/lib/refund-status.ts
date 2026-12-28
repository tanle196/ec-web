import { useTranslations } from "next-intl";
import type { RefundRequestResponseDto } from "@/api/main";

export type RefundRequestStatus = RefundRequestResponseDto["status"];

export function useRefundRequestStatusLabel() {
  const t = useTranslations("refundStatus");
  return (status: RefundRequestStatus) => t(status);
}

export function refundRequestStatusColor(status: RefundRequestStatus) {
  switch (status) {
    case "pending":
      return "text-primary-500";
    case "approved":
      return "text-success-500";
    case "rejected":
      return "text-danger-500";
  }
}
