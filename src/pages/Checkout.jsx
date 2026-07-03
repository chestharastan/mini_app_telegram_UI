import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { api } from "../api";
import { useCart } from "../store/cart";
import { money } from "../lib/format";
import {
  getTelegramUser,
  isInsideTelegram,
  setMainButtonLoading,
  showMainButton,
  showAlert,
} from "../telegram";
import { EmptyState, ErrorBox } from "../components/ui";
import { CartIcon } from "../components/icons";
import TelegramVerify from "../components/TelegramVerify";

export default function Checkout() {
  const { items, total, clear } = useCart();
  const navigate = useNavigate();
  const tgUser = getTelegramUser();
  const insideTelegram = isInsideTelegram();

  const [form, setForm] = useState({
    customer_name: tgUser ? [tgUser.first_name, tgUser.last_name].filter(Boolean).join(" ") : "",
    phone: "",
    address: "",
    note: "",
  });
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  const update = (key) => (e) => setForm((f) => ({ ...f, [key]: e.target.value }));

  function validate() {
    if (!form.customer_name.trim()) return "Please enter your name.";
    if (form.phone.trim().length < 3) return "Please enter a valid phone number.";
    if (!form.address.trim()) return "Please enter a delivery address.";
    return "";
  }

  async function submit() {
    const msg = validate();
    if (msg) {
      setError(msg);
      return;
    }
    setError("");
    setSubmitting(true);
    setMainButtonLoading(true);
    try {
      const order = await api.createOrder({
        ...form,
        items: items.map((i) => ({ product_id: i.id, quantity: i.quantity })),
      });
      clear();
      navigate(`/order/${order.id}/confirmed`, { replace: true, state: { order } });
    } catch (e) {
      setError(e.message);
      showAlert(e.message);
    } finally {
      setSubmitting(false);
      setMainButtonLoading(false);
    }
  }

  function handleTelegramVerified(user) {
    const name = [user.first_name, user.last_name].filter(Boolean).join(" ");
    if (!name) return;
    setForm((current) => ({
      ...current,
      customer_name: current.customer_name.trim() ? current.customer_name : name,
    }));
  }

  // Bind native MainButton to submit.
  useEffect(() => {
    if (items.length === 0) return;
    return showMainButton(`Place order · ${money(total)}`, submit);
  }, [items, total, form]);

  if (items.length === 0) {
    return <EmptyState icon={CartIcon} title="Nothing to check out" subtitle="Your cart is empty." />;
  }

  return (
    <div className="mx-auto max-w-4xl p-4 space-y-4 md:py-8 lg:grid lg:grid-cols-[1fr_20rem] lg:items-start lg:gap-8 lg:space-y-0">
      <div className="space-y-4">
        <h1 className="text-xl font-bold md:text-2xl">Checkout</h1>

        <ErrorBox message={error} />

        {!insideTelegram && <TelegramVerify onVerified={handleTelegramVerified} />}

        <div className="space-y-3">
          <Field label="Full name">
            <input className={inputCls} value={form.customer_name} onChange={update("customer_name")} placeholder="John Doe" />
          </Field>
          <Field label="Phone">
            <input className={inputCls} value={form.phone} onChange={update("phone")} placeholder="+1 555 123 4567" inputMode="tel" />
            {!insideTelegram && (
              <span className="text-xs text-tg-hint mt-1 block">
                We'll use this number to contact you and to show your orders on this device.
              </span>
            )}
          </Field>
          <Field label="Delivery address">
            <textarea className={inputCls} rows={3} value={form.address} onChange={update("address")} placeholder="Street, city, postal code" />
          </Field>
          <Field label="Note (optional)">
            <textarea className={inputCls} rows={2} value={form.note} onChange={update("note")} placeholder="Delivery instructions" />
          </Field>
        </div>
      </div>

      <div className="space-y-4 lg:sticky lg:top-24">
        <div className="rounded-2xl bg-tg-secondaryBg p-4 space-y-2 ring-1 ring-black/5 dark:ring-white/5">
          <p className="font-semibold">Order summary</p>
          {items.map((i) => (
            <div key={i.id} className="flex justify-between text-sm">
              <span className="text-tg-hint">
                {i.name} × {i.quantity}
              </span>
              <span>{money(i.price * i.quantity)}</span>
            </div>
          ))}
          <div className="flex justify-between font-bold pt-2 border-t border-black/10 dark:border-white/10">
            <span>Total</span>
            <span>{money(total)}</span>
          </div>
          <p className="text-xs text-tg-hint pt-1">Payment: Cash on delivery</p>
        </div>

        {/* In Telegram the native MainButton submits; on the web show a page button. */}
        {!insideTelegram && (
          <button
            onClick={submit}
            disabled={submitting}
            className="w-full rounded-xl bg-tg-button text-tg-buttonText py-3 font-semibold transition-opacity hover:opacity-90 disabled:opacity-50"
          >
            {submitting ? "Placing order..." : `Place order · ${money(total)}`}
          </button>
        )}
      </div>
    </div>
  );
}

const inputCls =
  "w-full rounded-xl bg-tg-secondaryBg px-4 py-2.5 outline-none placeholder:text-tg-hint focus:ring-2 focus:ring-tg-link/40 transition-shadow";

function Field({ label, children }) {
  return (
    <label className="block">
      <span className="text-sm text-tg-hint mb-1 block">{label}</span>
      {children}
    </label>
  );
}
