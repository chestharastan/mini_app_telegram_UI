import { useEffect } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useCart } from "../store/cart";
import { money } from "../lib/format";
import { isInsideTelegram, showMainButton } from "../telegram";
import { EmptyState, ProductImage } from "../components/ui";
import { CartIcon, XIcon } from "../components/icons";
import { QtyStepper } from "./ProductDetail";

export default function Cart() {
  const { items, total, setQuantity, removeItem } = useCart();
  const navigate = useNavigate();

  useEffect(() => {
    if (items.length === 0) return;
    return showMainButton(`Checkout · ${money(total)}`, () => navigate("/checkout"));
  }, [items.length, total, navigate]);

  if (items.length === 0) {
    return (
      <EmptyState
        icon={CartIcon}
        title="Your cart is empty"
        subtitle="Browse the shop and add some products."
        action={
          <Link to="/" className="rounded-xl bg-tg-button text-tg-buttonText px-5 py-2.5 font-semibold">
            Start shopping
          </Link>
        }
      />
    );
  }

  return (
    <div className="mx-auto max-w-2xl p-4 space-y-3 md:py-8">
      <h1 className="text-xl font-bold mb-1 md:text-2xl">Cart</h1>
      {items.map((item) => (
        <div
          key={item.id}
          className="flex gap-3 rounded-2xl bg-tg-secondaryBg p-3 ring-1 ring-black/5 dark:ring-white/5"
        >
          <ProductImage
            src={item.image_url}
            alt={item.name}
            className="h-20 w-20 rounded-xl shrink-0"
          />
          <div className="flex-1 min-w-0">
            <div className="flex justify-between gap-2">
              <p className="font-medium line-clamp-2">{item.name}</p>
              <button
                onClick={() => removeItem(item.id)}
                className="text-tg-hint hover:text-tg-text transition-colors"
                aria-label={`Remove ${item.name}`}
              >
                <XIcon className="h-4 w-4" />
              </button>
            </div>
            <div className="text-tg-hint text-sm">{money(item.price)} each</div>
            <div className="flex items-center justify-between mt-2">
              <QtyStepper
                value={item.quantity}
                min={1}
                max={item.stock ?? 99}
                onChange={(q) => setQuantity(item.id, q)}
              />
              <span className="font-bold">{money(item.price * item.quantity)}</span>
            </div>
          </div>
        </div>
      ))}

      <div className="flex justify-between items-center pt-3 text-lg font-bold border-t border-black/10">
        <span>Total</span>
        <span>{money(total)}</span>
      </div>

      {/* In Telegram the native MainButton handles this. */}
      {!isInsideTelegram() && (
        <button
          onClick={() => navigate("/checkout")}
          className="w-full rounded-xl bg-tg-button text-tg-buttonText py-3 font-semibold"
        >
          Checkout · {money(total)}
        </button>
      )}
    </div>
  );
}
