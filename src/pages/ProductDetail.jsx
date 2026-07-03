import { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { api } from "../api";
import { useCart } from "../store/cart";
import { money } from "../lib/format";
import { hapticImpact, isInsideTelegram, showMainButton } from "../telegram";
import { ErrorBox, ProductImage, Spinner } from "../components/ui";

export default function ProductDetail() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { addItem } = useCart();
  const [product, setProduct] = useState(null);
  const [qty, setQty] = useState(1);
  const [error, setError] = useState("");

  useEffect(() => {
    api
      .getProduct(id)
      .then(setProduct)
      .catch((e) => setError(e.message));
  }, [id]);

  // Native MainButton → add to cart and go to cart.
  useEffect(() => {
    if (!product || product.stock <= 0) return;
    return showMainButton(`Add ${qty} to cart · ${money(product.price * qty)}`, () => {
      addItem(product, qty);
      hapticImpact("medium");
      navigate("/cart");
    });
  }, [product, qty, addItem, navigate]);

  if (error) return <ErrorBox message={error} />;
  if (!product) return <Spinner />;

  const outOfStock = product.stock <= 0;

  return (
    <div className="mx-auto max-w-5xl md:grid md:grid-cols-2 md:gap-8 md:p-8">
      <ProductImage
        src={product.image_url}
        alt={product.name}
        className="w-full aspect-square md:rounded-2xl md:ring-1 md:ring-black/5"
      />
      <div className="p-4 space-y-4 md:p-0">
        <div>
          {product.category && (
            <span className="text-xs text-tg-hint uppercase tracking-wide">
              {product.category.name}
            </span>
          )}
          <h1 className="text-xl font-bold">{product.name}</h1>
          <div className="text-2xl font-extrabold mt-1">{money(product.price)}</div>
          <p className={`text-sm mt-1 ${outOfStock ? "text-red-500" : "text-tg-hint"}`}>
            {outOfStock ? "Out of stock" : `${product.stock} in stock`}
          </p>
        </div>

        {product.description && (
          <p className="text-tg-text/90 whitespace-pre-wrap leading-relaxed">
            {product.description}
          </p>
        )}

        {!outOfStock && (
          <div className="flex items-center gap-4">
            <span className="text-tg-hint">Quantity</span>
            <QtyStepper
              value={qty}
              min={1}
              max={product.stock}
              onChange={setQty}
            />
          </div>
        )}

        {/* Fallback button for non-Telegram browsers (MainButton unavailable). */}
        {!isInsideTelegram() && (
          <button
            disabled={outOfStock}
            onClick={() => {
              addItem(product, qty);
              navigate("/cart");
            }}
            className="w-full rounded-xl bg-tg-button text-tg-buttonText py-3 font-semibold disabled:opacity-40"
          >
            {outOfStock ? "Out of stock" : `Add ${qty} to cart`}
          </button>
        )}
      </div>
    </div>
  );
}

export function QtyStepper({ value, onChange, min = 0, max = Infinity }) {
  return (
    <div className="inline-flex items-center rounded-xl bg-tg-secondaryBg">
      <button
        onClick={() => onChange(Math.max(min, value - 1))}
        className="px-4 py-2 text-lg font-bold disabled:opacity-30"
        disabled={value <= min}
      >
        −
      </button>
      <span className="w-8 text-center font-semibold">{value}</span>
      <button
        onClick={() => onChange(Math.min(max, value + 1))}
        className="px-4 py-2 text-lg font-bold disabled:opacity-30"
        disabled={value >= max}
      >
        +
      </button>
    </div>
  );
}
