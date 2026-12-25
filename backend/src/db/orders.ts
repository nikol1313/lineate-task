import type { PoolClient } from "pg";
import { pool } from "./pool.ts";

type NewOrderItem = {
  productId: number;
  quantity: number;
  unitPrice: number;
};

export async function insertOrder(client: PoolClient, total: number) {
  // no payment step in this project, so orders just go straight to confirmed
  const result = await client.query(
    `INSERT INTO orders (status, total)
     VALUES ('confirmed', $1)
     RETURNING id, status, total, created_at AS "createdAt"`,
    [total],
  );
  return result.rows[0];
}

export async function insertOrderItem(client: PoolClient, orderId: number, item: NewOrderItem) {
  const result = await client.query(
    `INSERT INTO order_items (order_id, product_id, quantity, unit_price)
     VALUES ($1, $2, $3, $4)
     RETURNING id, product_id AS "productId", quantity, unit_price AS "unitPrice"`,
    [orderId, item.productId, item.quantity, item.unitPrice],
  );
  return result.rows[0];
}

export async function getOrder(orderId: number) {
  const orderResult = await pool.query(
    `SELECT id, status, total, created_at AS "createdAt"
     FROM orders
     WHERE id = $1`,
    [orderId],
  );
  if (orderResult.rows.length === 0) {
    return null;
  }

  const itemsResult = await pool.query(
    `SELECT id, product_id AS "productId", quantity, unit_price AS "unitPrice"
     FROM order_items
     WHERE order_id = $1
     ORDER BY id`,
    [orderId],
  );
  return { ...orderResult.rows[0], items: itemsResult.rows };
}
