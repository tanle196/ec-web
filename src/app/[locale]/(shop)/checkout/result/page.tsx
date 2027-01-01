"use client";

import { Suspense } from "react";
import { useSearchParams } from "next/navigation";
import { PaymentResult } from "@/components/checkout/payment-result";
import { getLatestPayment } from "@/lib/payment-status";
import { useOrderPayments } from "@/queries/payments";

/** Where the API sends customers coming back from VNPay (VNPAY_RESULT_URL). */
export default function CheckoutResultPage() {
  return (
    <Suspense fallback={null}>
      <CheckoutResultContent />
    </Suspense>
  );
}

function CheckoutResultContent() {
  const searchParams = useSearchParams();
  const orderId = searchParams.get("order_id");
  const { data: payments } = useOrderPayments(orderId ?? "");

  // The address only says what the browser came back with; once VNPay has
  // told the API the outcome, that is what counts.
  const status = getLatestPayment(payments?.data)?.status;
  const paid =
    status === "completed" ||
    (status !== "failed" && searchParams.get("status") === "success");

  return <PaymentResult paid={paid} orderId={orderId} />;
}
