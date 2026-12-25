import { Router } from "express";
import { getOrder } from "../db/orders.ts";
import { HttpError } from "../httpError.ts";
import { createOrder } from "../services/orderService.ts";
import type { CartItem } from "../services/orderService.ts";

// biggest number a postgres INTEGER can hold, anything above it would just give a 500
const MAX_INT = 2147483647;

function isPositiveInt(value: any) {
  return Number.isInteger(value) && value > 0 && value <= MAX_INT;
}

function validateItems(items: any): CartItem[] {
  if (!Array.isArray(items) || items.length === 0) {
    throw new HttpError(400, "items must be a non-empty array");
  }

  const cartItems: CartItem[] = [];
  for (const item of items) {
    if (!isPositiveInt(item?.productId) || !isPositiveInt(item?.quantity)) {
      throw new HttpError(400, "productId and quantity must be positive integers");
    }
    if (cartItems.some((cartItem) => cartItem.productId === item.productId)) {
      throw new HttpError(400, `Product ${item.productId} is listed more than once`);
    }
    cartItems.push({ productId: item.productId, quantity: item.quantity });
  }
  return cartItems;
}

export const ordersRouter = Router();

ordersRouter.post("/", async (req, res) => {
  const cartItems = validateItems(req.body?.items);
  const order = await createOrder(cartItems);
  res.status(201).json(order);
});

ordersRouter.get("/:id", async (req, res) => {
  const orderId = Number(req.params.id);
  if (!isPositiveInt(orderId)) {
    throw new HttpError(400, "Order id must be a positive integer");
  }

  const order = await getOrder(orderId);
  if (!order) {
    throw new HttpError(404, "Order not found");
  }
  res.json(order);
});
