import { useEffect, useState } from "react";
import { createOrder, fetchProducts } from "./api";
import Cart from "./components/Cart";
import ProductCard from "./components/ProductCard";
import { formatPrice } from "./formatPrice";
import type { CartItem, Order, Product } from "./types";

export default function App() {
  const [products, setProducts] = useState<Product[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [loadError, setLoadError] = useState("");
  const [cartItems, setCartItems] = useState<CartItem[]>([]);
  const [isCheckingOut, setIsCheckingOut] = useState(false);
  const [checkoutError, setCheckoutError] = useState("");
  const [confirmedOrder, setConfirmedOrder] = useState<Order | null>(null);

  async function loadProducts() {
    try {
      const data = await fetchProducts();
      setProducts(data);
      setLoadError("");
    } catch (error) {
      setLoadError((error as Error).message);
    } finally {
      setIsLoading(false);
    }
  }

  useEffect(() => {
    loadProducts();
  }, []);

  function getQuantityInCart(productId: number): number {
    return cartItems.find((item) => item.productId === productId)?.quantity ?? 0;
  }

  function addToCart(productId: number) {
    setConfirmedOrder(null);
    const quantity = getQuantityInCart(productId);
    if (quantity === 0) {
      setCartItems([...cartItems, { productId, quantity: 1 }]);
    } else {
      changeQuantity(productId, quantity + 1);
    }
  }

  function changeQuantity(productId: number, quantity: number) {
    setCartItems(
      cartItems.map((item) => (item.productId === productId ? { productId, quantity } : item)),
    );
  }

  function removeFromCart(productId: number) {
    setCartItems(cartItems.filter((item) => item.productId !== productId));
  }

  async function checkout() {
    setIsCheckingOut(true);
    setCheckoutError("");
    try {
      const order = await createOrder(cartItems);
      setConfirmedOrder(order);
      setCartItems([]);
    } catch (error) {
      setCheckoutError(`Checkout failed. ${(error as Error).message}`);
    }
    // reload even if it failed, someone else probably bought the last ones
    await loadProducts();
    setIsCheckingOut(false);
  }

  return (
    <main>
      <h1>Mini Shop</h1>

      {confirmedOrder && (
        <p className="message success" role="status">
          Order #{confirmedOrder.id} {confirmedOrder.status}. Total:{" "}
          {formatPrice(confirmedOrder.total)}
        </p>
      )}
      {checkoutError && (
        <p className="message error" role="alert">
          {checkoutError}
        </p>
      )}
      {loadError && (
        <p className="message error" role="alert">
          {loadError}
        </p>
      )}

      <div className="layout">
        <section className="product-grid" aria-label="Products">
          {isLoading && <p>Loading products...</p>}
          {products.map((product) => (
            <ProductCard
              key={product.id}
              product={product}
              quantityInCart={getQuantityInCart(product.id)}
              disabled={isCheckingOut}
              onAdd={() => addToCart(product.id)}
            />
          ))}
        </section>
        <Cart
          items={cartItems}
          products={products}
          isCheckingOut={isCheckingOut}
          onChangeQuantity={changeQuantity}
          onRemove={removeFromCart}
          onCheckout={checkout}
        />
      </div>
    </main>
  );
}
