# Mini E-Commerce Checkout

## About

A small shop where you can browse products, add them to a cart and place an order. The main focus is the checkout: it checks the stock, updates it and saves the order in one database transaction, so two people can't buy the same last item. There are no accounts or payments, so orders are confirmed right away.

## Tech stack

- TypeScript
- Node.js + Express
- React + Vite
- PostgreSQL, with node-pg-migrate for migrations
- Node test runner, Supertest, Testcontainers and Playwright for testing
- Docker Compose

## Running locally

You need Docker, and Node.js 24+ if you want to run the tests.

```bash
cp .env.example .env
docker compose up --build
```

Then open http://localhost:8081.

The `.env` file has the database settings. The default values work, so you don't have to change anything.

Migrations run automatically when the backend starts, and they also add some sample products. To run them yourself while the database is up:

```bash
cd backend
npm install
npm run migrate
```

To start over with an empty database, run `docker compose down -v`.

## Testing

Backend tests (Docker has to be running, since they start their own Postgres container):

```bash
cd backend
npm install
npm test
```

Playwright test (start the app with Docker Compose first):

```bash
cd frontend
npm install
npx playwright install chromium
npm run test:e2e
```

The Playwright test places a real order, so the stock goes down a bit every time you run it.

## Project structure

```text
backend/
  migrations/   tables and sample products
  src/routes/   API endpoints and request validation
  src/services/ checkout logic
  src/db/       database queries
  tests/        integration tests
frontend/
  src/          React app
  e2e/          Playwright test
```

**Time spent:** 1.5 days
