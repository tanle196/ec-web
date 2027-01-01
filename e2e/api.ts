import { expect } from "@playwright/test";

/** Direct calls to ec-api, for test setup and for what staff do. */
export const API_URL = (
  process.env.E2E_API_URL ?? "http://localhost:8000"
).replace(/\/+$/, "");

// Accounts created by ec-api's `npm run seed`
export const CUSTOMER = {
  email: "member@example.com",
  password: "Member@123",
};
const STAFF = { email: "superadmin@example.com", password: "SuperAdmin@123" };

async function call<T>(
  method: string,
  path: string,
  { token, body }: { token?: string; body?: unknown } = {},
): Promise<T> {
  const res = await fetch(API_URL + path, {
    method,
    headers: {
      ...(body !== undefined && { "Content-Type": "application/json" }),
      ...(token && { Authorization: `Bearer ${token}` }),
    },
    body: body === undefined ? undefined : JSON.stringify(body),
  });
  const text = await res.text();
  expect(res.ok, `${method} ${path}: ${res.status} ${text}`).toBe(true);
  return (text ? JSON.parse(text) : undefined) as T;
}

const tokens = new Map<string, Promise<string>>();

function login(path: string, account: { email: string; password: string }) {
  let token = tokens.get(path);
  if (!token) {
    token = call<{ accessToken: string }>("POST", path, { body: account }).then(
      (r) => r.accessToken,
    );
    tokens.set(path, token);
  }
  return token;
}

export const asCustomer = () => login("/auth/login", CUSTOMER);
const asStaff = () => login("/admin/auth/login", STAFF);

/** A customer with an empty cart and no saved address. */
export async function resetCustomer() {
  const token = await asCustomer();
  await call("DELETE", "/carts/me", { token });
  const addresses = await call<{ id: string }[]>("GET", "/users/me/addresses", {
    token,
  });
  for (const { id } of addresses) {
    await call("DELETE", `/users/me/addresses/${id}`, { token });
  }
}

export async function saveAddress() {
  await call("POST", "/users/me/addresses", {
    token: await asCustomer(),
    body: {
      fullName: "Nguyen Van A",
      phone: "0901234567",
      addressLine1: "1 Le Loi",
      city: "Quan 1",
      province: "Ho Chi Minh",
      isDefault: true,
    },
  });
}

interface Product {
  id: string;
  slug: string;
  name: string;
  variants: { id: string; stock: number; isActive: boolean }[];
}

/** A published product whose first variant can be bought. */
export async function findProduct(): Promise<Product> {
  const { data } = await call<{ data: { id: string }[] }>(
    "GET",
    "/products?status=published&limit=20",
  );
  for (const { id } of data) {
    const product = await call<Product>("GET", `/products/${id}`);
    const [variant] = product.variants;
    if (variant?.isActive && variant.stock >= 5) return product;
  }
  throw new Error("No product in stock; was the database seeded?");
}

export async function fillCart(product: Product) {
  await call("POST", "/carts/me/items", {
    token: await asCustomer(),
    body: { variant_id: product.variants[0].id, quantity: 1 },
  });
}

export async function getStock(product: Product) {
  const fresh = await call<Product>("GET", `/products/${product.id}`);
  return fresh.variants[0].stock;
}

export async function getOrderStatus(orderId: string) {
  const order = await call<{ status: string }>("GET", `/orders/me/${orderId}`, {
    token: await asCustomer(),
  });
  return order.status;
}

/** Staff confirm, pack, hand over to a carrier and record the delivery. */
export async function deliverOrder(orderId: string, from = "pending") {
  const token = await asStaff();
  const setStatus = (status: string) =>
    call("PATCH", `/admin/orders/${orderId}/status`, {
      token,
      body: { status },
    });
  if (from === "pending") await setStatus("confirmed");
  await setStatus("processing");
  const shipment = await call<{ id: string }>(
    "POST",
    `/admin/orders/${orderId}/shipments`,
    { token, body: { carrier: "manual", trackingNumber: "GHN-TEST-1" } },
  );
  await call("POST", `/admin/shipments/${shipment.id}/events`, {
    token,
    body: { status: "delivered" },
  });
}

/** Staff record the cash the courier collected. */
export async function markPaid(orderId: string) {
  const token = await asStaff();
  const { data } = await call<{ data: { id: string }[] }>(
    "GET",
    `/admin/payments?order_id=${orderId}`,
    { token },
  );
  await call("PATCH", `/admin/payments/${data[0].id}/status`, {
    token,
    body: { status: "completed" },
  });
}

export async function approveRefund(orderId: string) {
  const token = await asStaff();
  const { data } = await call<{ data: { id: string; order_id: string }[] }>(
    "GET",
    "/admin/refund-requests?status=pending&limit=100",
    { token },
  );
  const request = data.find((r) => r.order_id === orderId);
  expect(request, "a pending refund request for the order").toBeTruthy();
  await call("PATCH", `/admin/refund-requests/${request!.id}/approve`, {
    token,
    body: {},
  });
}
