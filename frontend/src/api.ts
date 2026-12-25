import type { CartItem, Order, Product } from "./types";

export async function fetchProducts(): Promise<Product[]> {
  const response = await fetch("/api/products");
  if (!response.ok) {
    throw new Error("Could not load products. Please try again.");
  }
  return response.json();
}

export async function createOrder(items: CartItem[]): Promise<Order> {
  const response = await fetch("/api/orders", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ items }),
  });

  if (!response.ok) {
    // if the backend is down nginx sends back an html page, so .json() would blow up
    const body = await response.json().catch(() => null);
    throw new Error(body?.error ?? "The server is unavailable. Please try again.");
  }
  return response.json();
}
