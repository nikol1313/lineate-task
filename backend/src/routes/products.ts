import { Router } from "express";
import { getProducts } from "../db/products.ts";

export const productsRouter = Router();

productsRouter.get("/", async (req, res) => {
  const products = await getProducts();
  res.json(products);
});
