import { formatPrice } from "../formatPrice";
import type { Product } from "../types";

type Props = {
  product: Product;
  quantityInCart: number;
  disabled: boolean;
  onAdd: () => void;
};

export default function ProductCard({ product, quantityInCart, disabled, onAdd }: Props) {
  const isOutOfStock = product.inventoryCount === 0;

  return (
    <article className="product-card">
      <h3>{product.name}</h3>
      <p>{product.description}</p>
      <strong>{formatPrice(product.price)}</strong>
      <span className="stock">
        {isOutOfStock ? "Out of stock" : `${product.inventoryCount} in stock`}
      </span>
      <button
        onClick={onAdd}
        disabled={disabled || quantityInCart >= product.inventoryCount}
        aria-label={`Add ${product.name} to cart`}
      >
        Add to cart
      </button>
    </article>
  );
}
