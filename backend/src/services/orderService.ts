import { insertOrder, insertOrderItem } from "../db/orders.ts";
import { pool } from "../db/pool.ts";
import { decreaseInventory, lockProducts } from "../db/products.ts";
import { HttpError } from "../httpError.ts";

export type CartItem = {
  productId: number;
  quantity: number;
};

export async function createOrder(cartItems: CartItem[]) {
  // pool.query() could use a different connection each time, and a transaction only works on one
  const client = await pool.connect();

  try {
    await client.query("BEGIN");

    // if someone else is buying the same products we wait here until they're done,
    // so the stock we read is always up to date
    const productIds = cartItems.map((item) => item.productId);
    const products = await lockProducts(client, productIds);

    let total = 0;
    const itemsToSave = [];

    for (const item of cartItems) {
      const product = products.find((p) => p.id === item.productId);
      if (!product) {
        throw new HttpError(404, `Product ${item.productId} does not exist`);
      }
      if (product.inventoryCount < item.quantity) {
        throw new HttpError(
          409,
          `Not enough stock for ${product.name}: ${product.inventoryCount} available`,
        );
      }

      await decreaseInventory(client, product.id, item.quantity);
      total += product.price * item.quantity;
      itemsToSave.push({
        productId: product.id,
        quantity: item.quantity,
        unitPrice: product.price,
      });
    }

    const order = await insertOrder(client, total);

    const orderItems = [];
    for (const item of itemsToSave) {
      const orderItem = await insertOrderItem(client, order.id, item);
      orderItems.push(orderItem);
    }

    await client.query("COMMIT");
    return { ...order, items: orderItems };
  } catch (error) {
    // puts back any stock we already took for earlier items in the cart
    await client.query("ROLLBACK");
    throw error;
  } finally {
    client.release();
  }
}
