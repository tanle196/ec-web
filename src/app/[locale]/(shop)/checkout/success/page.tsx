"use client";

import { Suspense } from "react";
import { useSearchParams } from "next/navigation";
import { PaymentResult } from "@/components/checkout/payment-result";

export default function CheckoutSuccessPage() {
  return (
    <Suspense fallback={null}>
      <CheckoutSuccessContent />
    </Suspense>
  );
}

function CheckoutSuccessContent() {
  const orderId = useSearchParams().get("order_id");
  return <PaymentResult paid orderId={orderId} />;
}
