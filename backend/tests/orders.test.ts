import assert from "node:assert/strict";
import { after, before, beforeEach, test } from "node:test";
import { PostgreSqlContainer, type StartedPostgreSqlContainer } from "@testcontainers/postgresql";
import type { Express } from "express";
import type { Pool } from "pg";
import request from "supertest";
import { runMigrations } from "../src/db/migrate.ts";

const STARTING_STOCK = 5;

let container: StartedPostgreSqlContainer;
let app: Express;
let pool: Pool;

before(async () => {
  container = await new PostgreSqlContainer("postgres:17-alpine").start();
  process.env.DATABASE_URL = container.getConnectionUri();
  await runMigrations(process.env.DATABASE_URL);

  // can't import these at the top, pool.ts reads DATABASE_URL as soon as it's loaded
  const appModule = await import("../src/app.ts");
  const poolModule = await import("../src/db/pool.ts");
  app = appModule.app;
  pool = poolModule.pool;
});

after(async () => {
  await pool?.end();
  await container?.stop();
});

beforeEach(async () => {
  await pool.query("TRUNCATE orders, order_items");
  await pool.query("UPDATE products SET inventory_count = $1", [STARTING_STOCK]);
});

async function getStock(productId: number): Promise<number> {
  const result = await pool.query("SELECT inventory_count FROM products WHERE id = $1", [productId]);
  return result.rows[0].inventory_count;
}

async function countOrders(): Promise<number> {
  const result = await pool.query("SELECT count(*)::int AS count FROM orders");
  return result.rows[0].count;
}

test("GET /api/products returns the seeded products", async () => {
  const response = await request(app).get("/api/products").expect(200);

  assert.equal(response.body.length, 9);
  assert.deepEqual(response.body[0], {
    id: 1,
    name: "Wireless Mouse",
    description: "Compact 2.4 GHz mouse with silent buttons",
    price: 2499,
    inventoryCount: STARTING_STOCK,
  });
});

test("POST /api/orders creates an order using database prices", async () => {
  const response = await request(app)
    .post("/api/orders")
    .send({
      items: [
        { productId: 1, quantity: 2, price: 1 },
        { productId: 2, quantity: 1 },
      ],
    })
    .expect(201);

  assert.equal(response.body.status, "confirmed");
  assert.equal(response.body.total, 2 * 2499 + 7999);
  assert.equal(response.body.items.length, 2);
  assert.equal(await getStock(1), STARTING_STOCK - 2);
  assert.equal(await getStock(2), STARTING_STOCK - 1);

  const savedOrder = await request(app).get(`/api/orders/${response.body.id}`).expect(200);
  assert.deepEqual(savedOrder.body, response.body);
});

test("POST /api/orders rejects an order when inventory is insufficient", async () => {
  const response = await request(app)
    .post("/api/orders")
    .send({ items: [{ productId: 1, quantity: STARTING_STOCK + 1 }] })
    .expect(409);

  assert.match(response.body.error, /Not enough stock for Wireless Mouse/);
  assert.equal(await getStock(1), STARTING_STOCK);
});

test("a failed checkout leaves inventory and orders unchanged", async () => {
  // product 1 is fine so its stock already went down by the time product 2 fails,
  // which means the rollback actually has something to undo
  await request(app)
    .post("/api/orders")
    .send({
      items: [
        { productId: 1, quantity: 2 },
        { productId: 2, quantity: STARTING_STOCK + 1 },
      ],
    })
    .expect(409);

  assert.equal(await getStock(1), STARTING_STOCK);
  assert.equal(await getStock(2), STARTING_STOCK);
  assert.equal(await countOrders(), 0);
});

test("concurrent checkouts cannot oversell the same product", async () => {
  const order = { items: [{ productId: 1, quantity: 3 }] };

  // the two requests don't always overlap, so one try could pass just by luck
  for (let round = 1; round <= 20; round++) {
    await pool.query("UPDATE products SET inventory_count = 5 WHERE id = 1");

    // only 5 in stock and both want 3, so one has to fail
    const [first, second] = await Promise.all([
      request(app).post("/api/orders").send(order),
      request(app).post("/api/orders").send(order),
    ]);

    assert.deepEqual([first.status, second.status].sort(), [201, 409]);
    assert.equal(await getStock(1), 2);
    assert.equal(await countOrders(), round);
  }
});

test("POST /api/orders rejects invalid request bodies", async () => {
  const invalidBodies = [
    {},
    { items: [] },
    { items: [null] },
    { items: [{ productId: 1, quantity: 0 }] },
    { items: [{ productId: 1, quantity: 1.5 }] },
    { items: [{ productId: 1, quantity: "2" }] },
    { items: [{ productId: 1, quantity: 1 }, { productId: 1, quantity: 1 }] },
  ];

  for (const body of invalidBodies) {
    const response = await request(app).post("/api/orders").send(body);
    assert.equal(response.status, 400, `expected 400 for ${JSON.stringify(body)}`);
  }
  assert.equal(await countOrders(), 0);
});

test("unknown products and orders return 404", async () => {
  await request(app)
    .post("/api/orders")
    .send({ items: [{ productId: 9999, quantity: 1 }] })
    .expect(404);
  await request(app).get("/api/orders/9999").expect(404);
});
