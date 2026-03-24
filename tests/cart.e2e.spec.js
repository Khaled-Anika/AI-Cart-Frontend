import { test, expect } from "@bgotink/playwright-coverage";
import { formatMoney } from "../src/utils/formatMoney.js";

function createInMemoryCart() {
  const itemsBySku = new Map();

  function getCart() {
    const items = Array.from(itemsBySku.values());
    const totalQty = items.reduce((sum, it) => sum + it.qty, 0);
    const totalPrice = items.reduce((sum, it) => sum + it.qty * it.price, 0);
    return { items, totalQty, totalPrice };
  }

  function addItem({ sku, name, price, qty }) {
    const existing = itemsBySku.get(sku);
    if (existing) {
      itemsBySku.set(sku, {
        sku,
        name: name ?? existing.name,
        price: price ?? existing.price,
        qty: existing.qty + qty,
      });
    } else {
      itemsBySku.set(sku, { sku, name, price, qty });
    }
    return getCart();
  }

  function removeItem({ sku }) {
    itemsBySku.delete(sku);
  }

  return { getCart, addItem, removeItem };
}

async function mockCartApi(page, cart) {
  await page.route("**/api/cart", async (route) => {
    if (route.request().method() !== "GET") return route.fallback();
    await route.fulfill({
      status: 200,
      contentType: "application/json",
      body: JSON.stringify(cart.getCart()),
    });
  });

  await page.route("**/api/cart/items", async (route) => {
    if (route.request().method() !== "POST") return route.fallback();

    const postData = route.request().postData() || "{}";
    const parsed = JSON.parse(postData);

    const { sku, name, price, qty } = parsed;
    // Mirror backend expectations enough for the UI tests:
    // - sku/name are strings
    // - price is a finite number
    // - qty is a positive integer
    if (typeof sku !== "string" || sku.trim().length === 0) {
      return route.fulfill({ status: 400, contentType: "application/json", body: JSON.stringify({ error: "sku is required" }) });
    }
    if (typeof name !== "string" || name.trim().length === 0) {
      return route.fulfill({ status: 400, contentType: "application/json", body: JSON.stringify({ error: "name is required" }) });
    }
    if (typeof price !== "number" || !Number.isFinite(price)) {
      return route.fulfill({ status: 400, contentType: "application/json", body: JSON.stringify({ error: "price must be a number" }) });
    }
    if (!Number.isInteger(qty) || qty <= 0) {
      return route.fulfill({ status: 400, contentType: "application/json", body: JSON.stringify({ error: "qty must be a positive integer" }) });
    }

    const updated = cart.addItem({
      sku,
      name,
      price,
      qty,
    });

    return route.fulfill({
      status: 201,
      contentType: "application/json",
      body: JSON.stringify(updated),
    });
  });

  await page.route("**/api/cart/items/**", async (route) => {
    if (route.request().method() !== "DELETE") return route.fallback();
    const match = route.request().url().match(/\/api\/cart\/items\/([^/?#]+)/);
    const sku = match ? decodeURIComponent(match[1]) : "";
    cart.removeItem({ sku });
    return route.fulfill({ status: 204, body: "" });
  });
}

test.describe("Cart UI", () => {
  test("user can add items and totals update", async ({ page }) => {
    const cart = createInMemoryCart();
    await mockCartApi(page, cart);

    await page.goto("/");

    const summary = page.locator('[aria-label="Cart summary"]');
    await expect(summary).toContainText("0 item(s)");
    await expect(summary).toContainText(formatMoney(0));
    await expect(page.getByText("Cart is empty. Add an item above.")).toBeVisible();

    await page.locator("#sku").fill("SKU-1");
    await page.locator("#name").fill("Apple");
    await page.locator("#price").fill("5");
    await page.locator("#qty").fill("2");

    await page.getByRole("button", { name: /Add\s*\/\s*Merge/i }).click();

    const itemCard = page.locator(".itemCard", { hasText: "SKU: SKU-1" });
    await expect(itemCard).toContainText("Apple");
    await expect(itemCard).toContainText("Qty: 2");

    const expectedLineTotal = formatMoney(10);
    await expect(itemCard).toContainText(expectedLineTotal);

    await expect(summary).toContainText("2 item(s)");
    await expect(summary).toContainText(expectedLineTotal);
  });

  test("user can remove an item from the cart", async ({ page }) => {
    const cart = createInMemoryCart();
    await mockCartApi(page, cart);

    await page.goto("/");

    // Add two different items
    await page.locator("#sku").fill("SKU-1");
    await page.locator("#name").fill("Apple");
    await page.locator("#price").fill("3");
    await page.locator("#qty").fill("2");
    await page.getByRole("button", { name: /Add\s*\/\s*Merge/i }).click();

    // Wait for the first add to finish (React resets form after success).
    const sku1Card = page.locator(".itemCard", { hasText: "SKU: SKU-1" });
    await expect(sku1Card).toBeVisible();
    await expect(sku1Card).toContainText("Apple");
    await expect(page.locator('[aria-label="Cart summary"]')).toContainText("2 item(s)");

    await page.locator("#sku").fill("SKU-2");
    await page.locator("#name").fill("Orange");
    await page.locator("#price").fill("10");
    await page.locator("#qty").fill("1");
    await page.getByRole("button", { name: /Add\s*\/\s*Merge/i }).click();

    const summary = page.locator('[aria-label="Cart summary"]');
    await expect(summary).toContainText("3 item(s)");
    await expect(summary).toContainText(formatMoney(16)); // 2*3 + 1*10

    // Remove SKU-1 and verify SKU-2 remains
    await sku1Card.getByRole("button", { name: "Remove" }).click();

    const sku2Card = page.locator(".itemCard", { hasText: "SKU: SKU-2" });
    await expect(sku2Card).toContainText("Orange");
    await expect(sku1Card).toHaveCount(0);

    await expect(summary).toContainText("1 item(s)");
    await expect(summary).toContainText(formatMoney(10));
  });
});

