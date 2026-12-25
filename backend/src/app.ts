import express from "express";
import type { NextFunction, Request, Response } from "express";
import { HttpError } from "./httpError.ts";
import { ordersRouter } from "./routes/orders.ts";
import { productsRouter } from "./routes/products.ts";

export const app = express();

app.use(express.json());
app.use("/api/products", productsRouter);
app.use("/api/orders", ordersRouter);

app.use((req, res) => {
  res.status(404).json({ error: "Not found" });
});

// dont remove next even though it's unused, express needs all 4 params to know this is an error handler
app.use((error: any, req: Request, res: Response, next: NextFunction) => {
  if (error instanceof HttpError) {
    res.status(error.status).json({ error: error.message });
  } else if (error.type === "entity.parse.failed") {
    // this one comes from express.json() when the body is broken json
    res.status(400).json({ error: "Request body is not valid JSON" });
  } else {
    console.error(error);
    res.status(500).json({ error: "Internal server error" });
  }
});
