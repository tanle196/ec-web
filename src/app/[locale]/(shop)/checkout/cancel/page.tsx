"use client";

import { Suspense } from "react";
import { useSearchParams } from "next/navigation";
import { PaymentResult } from "@/components/checkout/payment-result";

export default function CheckoutCancelPage() {
  return (
    <Suspense fallback={null}>
      <CheckoutCancelContent />
    </Suspense>
  );
}

function CheckoutCancelContent() {
  const orderId = useSearchParams().get("order_id");
  return <PaymentResult paid={false} orderId={orderId} />;
}
