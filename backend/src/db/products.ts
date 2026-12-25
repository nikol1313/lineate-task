import type { PoolClient } from "pg";
import { pool } from "./pool.ts";

export type Product = {
  id: number;
  name: string;
  description: string;
  price: number;
  inventoryCount: number;
};

export async function getProducts(): Promise<Product[]> {
  const result = await pool.query(
    `SELECT id, name, description, price, inventory_count AS "inventoryCount"
     FROM products
     ORDER BY id`,
  );
  return result.rows;
}

// FOR UPDATE keeps these rows locked until commit/rollback
// if two checkouts locked the same products in a different order
// they could end up waiting on each other forever (deadlock)
export async function lockProducts(client: PoolClient, productIds: number[]): Promise<Product[]> {
  const result = await client.query(
    `SELECT id, name, description, price, inventory_count AS "inventoryCount"
     FROM products
     WHERE id = ANY($1)
     ORDER BY id
     FOR UPDATE`,
    [productIds],
  );
  return result.rows;
}

export async function decreaseInventory(client: PoolClient, productId: number, quantity: number) {
  await client.query(
    "UPDATE products SET inventory_count = inventory_count - $1 WHERE id = $2",
    [quantity, productId],
  );
}
