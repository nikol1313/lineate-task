import { expect, test } from "@playwright/test";

test("a customer can buy a product", async ({ page }) => {
  await page.goto("/");

  const products = page.getByRole("article");
  await expect(products).toHaveCount(9);

  const notebook = products.filter({ hasText: "Notebook" });
  const stockText = await notebook.getByText("in stock").innerText();
  const stockBefore = parseInt(stockText);

  await page.getByRole("button", { name: "Add Notebook to cart" }).click();
  await page.getByRole("button", { name: "Increase quantity of Notebook" }).click();

  const cart = page.getByLabel("Shopping cart");
  await expect(cart.getByRole("listitem")).toContainText("$17.98");

  const responsePromise = page.waitForResponse("**/api/orders");
  await page.getByRole("button", { name: "Checkout" }).click();
  const response = await responsePromise;
  const order = await response.json();

  await expect(page.getByRole("status")).toHaveText(`Order #${order.id} confirmed. Total: $17.98`);
  await expect(cart).toContainText("Your cart is empty.");
  await expect(notebook).toContainText(`${stockBefore - 2} in stock`);

  // also ask the api, to be sure it's really in the db and not just on screen
  const savedResponse = await page.request.get(`/api/orders/${order.id}`);
  const savedOrder = await savedResponse.json();
  expect(savedOrder.status).toBe("confirmed");
  expect(savedOrder.items[0].quantity).toBe(2);
});
