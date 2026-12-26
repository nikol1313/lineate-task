import { formatPrice } from "../formatPrice";
import type { Product } from "../types";

type Props = {
  product: Product;
  quantity: number;
  disabled: boolean;
  onChangeQuantity: (productId: number, quantity: number) => void;
  onRemove: (productId: number) => void;
};

export default function CartRow({ product, quantity, disabled, onChangeQuantity, onRemove }: Props) {
  return (
    <li>
      <div className="cart-row">
        <span>{product.name}</span>
        <span>{formatPrice(product.price * quantity)}</span>
      </div>
      <div className="cart-row">
        <div className="quantity">
          <button
            onClick={() => onChangeQuantity(product.id, quantity - 1)}
            disabled={disabled || quantity <= 1}
            aria-label={`Decrease quantity of ${product.name}`}
          >
            -
          </button>
          <span>{quantity}</span>
          <button
            onClick={() => onChangeQuantity(product.id, quantity + 1)}
            disabled={disabled || quantity >= product.inventoryCount}
            aria-label={`Increase quantity of ${product.name}`}
          >
            +
          </button>
        </div>
        <button
          onClick={() => onRemove(product.id)}
          disabled={disabled}
          aria-label={`Remove ${product.name}`}
        >
          Remove
        </button>
      </div>
    </li>
  );
}
