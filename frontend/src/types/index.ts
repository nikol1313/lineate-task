export type Product = {
  id: number;
  name: string;
  description: string;
  price: number;
  inventoryCount: number;
};

export type CartItem = {
  productId: number;
  quantity: number;
};

export type Order = {
  id: number;
  status: "pending" | "confirmed" | "cancelled";
  total: number;
};
