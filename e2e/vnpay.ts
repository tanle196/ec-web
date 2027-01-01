import { createHmac } from "node:crypto";
import type { Page } from "@playwright/test";
import { API_URL } from "./api";

/**
 * Stands in for VNPay: answers the payment page the customer is sent to,
 * tells the API the outcome (the IPN, signed as VNPay does) and sends the
 * customer back. ec-api must run with this same VNPAY_HASH_SECRET.
 */
const HASH_SECRET = process.env.E2E_VNPAY_HASH_SECRET ?? "e2e-vnpay-secret";

const encode = (v: string) => encodeURIComponent(v).replace(/%20/g, "+");

function sign(params: Record<string, string>) {
  const query = Object.keys(params)
    .sort()
    .map((k) => `${encode(k)}=${encode(params[k])}`)
    .join("&");
  const hash = createHmac("sha512", HASH_SECRET).update(query).digest("hex");
  return `${query}&vnp_SecureHash=${hash}`;
}

type Outcome = "paid" | "cancelled" | "left";

/**
 * What the next customers sent to VNPay do there. "left" keeps them on
 * VNPay's page, as if they closed the tab or pressed Back.
 */
export async function mockVnpay(page: Page) {
  let outcome: Outcome = "paid";
  let transaction = Date.now();

  await page.route("https://sandbox.vnpayment.vn/**", async (route) => {
    if (outcome === "left") {
      return route.fulfill({ contentType: "text/html", body: "VNPay" });
    }
    const sent = new URL(route.request().url()).searchParams;
    const ok = outcome === "paid";
    const query = sign({
      vnp_TmnCode: sent.get("vnp_TmnCode")!,
      vnp_TxnRef: sent.get("vnp_TxnRef")!,
      vnp_Amount: sent.get("vnp_Amount")!,
      vnp_OrderInfo: sent.get("vnp_OrderInfo")!,
      vnp_ResponseCode: ok ? "00" : "24", // 24: cancelled by the customer
      vnp_TransactionStatus: ok ? "00" : "02",
      vnp_TransactionNo: ok ? String(transaction++) : "0",
      vnp_BankCode: "NCB",
      vnp_PayDate: "20260101120000",
    });
    const ipn = await fetch(`${API_URL}/payments/webhooks/vnpay/ipn?${query}`);
    const { RspCode } = (await ipn.json()) as { RspCode: string };
    if (RspCode !== "00") throw new Error(`IPN refused: ${RspCode}`);
    await route.fulfill({
      status: 302,
      headers: {
        location: `${API_URL}/payments/webhooks/vnpay/return?${query}`,
      },
    });
  });

  return {
    customerWill(next: Outcome) {
      outcome = next;
    },
  };
}
