import { formatPrice } from "../formatPrice";
import type { CartItem, Product } from "../types";
import CartRow from "./CartRow";

type Props = {
  items: CartItem[];
  products: Product[];
  isCheckingOut: boolean;
  onChangeQuantity: (productId: number, quantity: number) => void;
  onRemove: (productId: number) => void;
  onCheckout: () => void;
};

export default function Cart(props: Props) {
  const { items, products, isCheckingOut, onChangeQuantity, onRemove, onCheckout } = props;

  if (items.length === 0) {
    return (
      <aside className="cart" aria-label="Shopping cart">
        <h2>Cart</h2>
        <p>Your cart is empty.</p>
      </aside>
    );
  }

  let total = 0;
  const rows = [];

  for (const item of items) {
    const product = products.find((p) => p.id === item.productId);
    if (!product) continue;

    total += product.price * item.quantity;
    rows.push(
      <CartRow
        key={product.id}
        product={product}
        quantity={item.quantity}
        disabled={isCheckingOut}
        onChangeQuantity={onChangeQuantity}
        onRemove={onRemove}
      />,
    );
  }

  return (
    <aside className="cart" aria-label="Shopping cart">
      <h2>Cart</h2>
      <ul>{rows}</ul>
      <div className="cart-row cart-total">
        <span>Total</span>
        <span>{formatPrice(total)}</span>
      </div>
      <button className="checkout" onClick={onCheckout} disabled={isCheckingOut}>
        {isCheckingOut ? "Processing..." : "Checkout"}
      </button>
    </aside>
  );
}
