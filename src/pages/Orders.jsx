import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { api, getWebSession } from "../api";
import { formatDate, money, statusColor } from "../lib/format";
import { hapticImpact, isInsideTelegram, telegramShopUrl } from "../telegram";
import { EmptyState, ErrorBox, Spinner } from "../components/ui";
import { ChevronRightIcon, PackageIcon } from "../components/icons";
import OrderDetailSheet from "../components/OrderDetailSheet";
import TelegramVerify from "../components/TelegramVerify";

export default function Orders() {
  // Web visitors get a session token after their first checkout; without one
  // there is nothing to fetch (and the API would reject the request anyway).
  const [hasWebSession, setHasWebSession] = useState(Boolean(getWebSession()));
  const canFetch = isInsideTelegram() || hasWebSession;

  const [orders, setOrders] = useState(null);
  const [error, setError] = useState("");
  const [selected, setSelected] = useState(null);

  useEffect(() => {
    if (!canFetch) return;
    api
      .myOrders()
      .then(setOrders)
      .catch((e) => setError(e.message));
  }, [canFetch]);

  if (!canFetch) {
    const tgUrl = telegramShopUrl();
    return (
      <EmptyState
        icon={PackageIcon}
        title="No orders on this device"
        subtitle="Orders you place here are tracked by your phone number after checkout. For live updates, shop inside Telegram."
        action={
          <div className="flex flex-col gap-2 items-center">
            <Link to="/" className="rounded-xl bg-tg-button text-tg-buttonText px-5 py-2.5 font-semibold">
              Start shopping
            </Link>
            <TelegramVerify onVerified={() => setHasWebSession(true)} />
            {tgUrl && (
              <a href={tgUrl} target="_blank" rel="noreferrer" className="text-tg-link font-medium text-sm">
                Open in Telegram
              </a>
            )}
          </div>
        }
      />
    );
  }

  if (error) return <ErrorBox message={error} />;
  if (!orders) return <Spinner />;
  if (orders.length === 0) {
    return (
      <EmptyState
        icon={PackageIcon}
        title="No orders yet"
        subtitle="Your past orders will show up here."
        action={
          <Link to="/" className="rounded-xl bg-tg-button text-tg-buttonText px-5 py-2.5 font-semibold">
            Start shopping
          </Link>
        }
      />
    );
  }

  function open(order) {
    hapticImpact("light");
    setSelected(order);
  }

  return (
    <div className="mx-auto max-w-2xl p-4 space-y-3 md:py-8">
      <h1 className="text-xl font-bold md:text-2xl">My orders</h1>

      {orders.map((order) => {
        const itemCount = order.items.reduce((n, i) => n + i.quantity, 0);
        return (
          <button
            key={order.id}
            onClick={() => open(order)}
            className="w-full text-left rounded-2xl bg-tg-secondaryBg p-4 ring-1 ring-black/5 dark:ring-white/5 transition hover:shadow-md active:opacity-70"
          >
            <div className="flex justify-between items-center">
              <span className="font-semibold">Order #{order.id}</span>
              <span className={`text-xs px-2 py-1 rounded-full capitalize ${statusColor(order.status)}`}>
                {order.status}
              </span>
            </div>
            <div className="text-xs text-tg-hint mt-0.5">{formatDate(order.created_at)}</div>
            <div className="flex justify-between items-center mt-2">
              <span className="text-sm text-tg-hint">
                {itemCount} item{itemCount !== 1 ? "s" : ""}
              </span>
              <span className="font-bold flex items-center gap-1">
                {money(order.total)}
                <ChevronRightIcon className="h-4 w-4 text-tg-hint" />
              </span>
            </div>
          </button>
        );
      })}

      <OrderDetailSheet order={selected} onClose={() => setSelected(null)} />
    </div>
  );
}
