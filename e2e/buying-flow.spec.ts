import { expect, test, type Page } from "@playwright/test";
import {
  CUSTOMER,
  approveRefund,
  asCustomer,
  deliverOrder,
  fillCart,
  findProduct,
  getOrderStatus,
  getStock,
  markPaid,
  resetCustomer,
  saveAddress,
} from "./api";
import { mockVnpay } from "./vnpay";

async function signIn(page: Page) {
  // The newsletter form in the footer has an email field too
  await page.locator('input[type="email"]').first().fill(CUSTOMER.email);
  await page.locator('input[type="password"]').fill(CUSTOMER.password);
  await page.locator('form button[type="submit"]').last().click();
}

/** Signed in, with one product in the cart and an address: ready to order. */
async function openCheckout(page: Page, baseURL = "") {
  const product = await findProduct();
  await fillCart(product);
  await saveAddress();
  // Not through the sign-in form: the API allows 5 sign-ins a minute
  const value = await asCustomer();
  await page
    .context()
    .addCookies([{ name: "accessToken", value, url: new URL(baseURL).origin }]);
  await page.goto("/en/checkout");
}

const placeOrder = (page: Page) =>
  page.getByRole("button", { name: "Place Order" }).click();

/** Opens the order from a result page and returns its id. */
async function openOrder(page: Page, link: string) {
  await page.getByRole("link", { name: link }).click();
  await expect(page).toHaveURL(/\/account\/orders\/[\w-]+$/);
  return page.url().split("/").pop()!;
}

const payment = (page: Page) =>
  page.locator("div.bg-white", {
    has: page.getByText("Payment", { exact: true }),
  });

test.beforeEach(resetCustomer);

test("a guest buys with cash on delivery, receives it and is refunded", async ({
  page,
}) => {
  const product = await findProduct();
  const stock = await getStock(product);

  await page.goto(`/en/products/${product.slug}`);
  await page
    .getByRole("button", { name: "Add to cart", exact: false })
    .first()
    .click();
  await page.goto("/en/cart");
  await expect(page.getByText(product.name).first()).toBeVisible();
  await page.getByRole("link", { name: "Proceed to Checkout" }).click();

  // Ordering needs an account; the guest cart comes along
  await signIn(page);
  await expect(page).toHaveURL(/\/en\/checkout$/);
  await expect(page.getByText(product.name).first()).toBeVisible();

  await page.getByLabel("Full Name").fill("Nguyen Van A");
  await page.getByLabel("Phone Number").fill("0901234567");
  await page.getByLabel("Address Line 1").fill("1 Le Loi");
  await page.getByLabel("City").fill("Quan 1");
  await page.getByLabel("Province/State").fill("Ho Chi Minh");
  await page.getByRole("button", { name: "Save Address" }).click();

  await expect(page.getByRole("radio", { name: /Cash on/ })).toBeChecked();
  await placeOrder(page);
  await expect(page.getByText(/^ORD-/)).toBeVisible();
  expect(await getStock(product)).toBe(stock - 1);

  const orderId = await openOrder(page, "View Order");
  await expect(
    page.getByText("You will pay in cash when your order arrives."),
  ).toBeVisible();

  await deliverOrder(orderId);
  await markPaid(orderId);
  await page.reload();
  await expect(page.getByText(/Order has been delivered/)).toBeVisible();
  await expect(payment(page).getByText("Paid", { exact: true })).toBeVisible();

  await page.getByRole("button", { name: "Request Refund" }).click();
  await page.getByRole("dialog").getByRole("button", { name: "+" }).click();
  await page.getByLabel("Reason").fill("Broken on arrival");
  await page.getByRole("button", { name: "Submit Request" }).click();
  await expect(page.getByText(/Requested on/)).toBeVisible();

  await approveRefund(orderId);
  await page.reload();
  await expect(
    page.getByText("Order has been refunded.").first(),
  ).toBeVisible();
});

test("a customer pays with VNPay", async ({ page, baseURL }) => {
  await mockVnpay(page);
  await openCheckout(page, baseURL);
  await page.getByRole("radio", { name: /VNPay/ }).check();
  await placeOrder(page);

  await expect(page.getByText("Payment received")).toBeVisible();
  const orderId = await openOrder(page, "View Order");
  await expect(payment(page).getByText("Paid", { exact: true })).toBeVisible();
  expect(await getOrderStatus(orderId)).toBe("confirmed");
});

test("a customer cancels at VNPay, then pays", async ({ page, baseURL }) => {
  const vnpay = await mockVnpay(page);
  vnpay.customerWill("cancelled");
  await openCheckout(page, baseURL);
  await page.getByRole("radio", { name: /VNPay/ }).check();
  await placeOrder(page);

  await expect(page.getByText("Payment not completed")).toBeVisible();
  const orderId = await openOrder(page, "Retry Payment");
  expect(await getOrderStatus(orderId)).toBe("pending");

  vnpay.customerWill("paid");
  await page.getByRole("button", { name: "Retry Payment" }).click();
  await page.getByRole("dialog").getByText("VNPay", { exact: true }).click();
  await page.getByRole("button", { name: "Confirm Payment" }).click();
  await expect(page.getByText("Payment received")).toBeVisible();
  expect(await getOrderStatus(orderId)).toBe("confirmed");
});

test("a customer who leaves VNPay's page can go back and pay", async ({
  page,
  baseURL,
}) => {
  const vnpay = await mockVnpay(page);
  vnpay.customerWill("left");
  await openCheckout(page, baseURL);
  await page.getByRole("radio", { name: /VNPay/ }).check();
  await placeOrder(page);
  await expect(page).toHaveURL(/vnpayment/);

  vnpay.customerWill("paid");
  await page.goto("/en/account/orders");
  await page
    .getByRole("link", { name: /View Details/i })
    .first()
    .click();
  await page.getByRole("link", { name: "Continue Payment" }).click();
  await expect(page.getByText("Payment received")).toBeVisible();
});
