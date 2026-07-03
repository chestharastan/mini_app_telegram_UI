import Sheet from "./Sheet";
import { ProductImage } from "./ui";
import { CheckIcon, XIcon } from "./icons";
import { formatDate, money, statusColor } from "../lib/format";

const FLOW = ["received", "processing", "shipped", "delivered"];
const STEP_LABEL = {
  received: "Order placed",
  processing: "Processing",
  shipped: "Shipped",
  delivered: "Delivered",
};

export default function OrderDetailSheet({ order, onClose }) {
  if (!order) return null;
  const cancelled = order.status === "cancelled";

  return (
    <Sheet open={Boolean(order)} onClose={onClose} title={`Order #${order.id}`}>
      <div className="space-y-5">
        {/* Header: date + status */}
        <div className="flex items-center justify-between">
          <span className="text-sm text-tg-hint">{formatDate(order.created_at)}</span>
          <span className={`text-xs px-2.5 py-1 rounded-full capitalize ${statusColor(order.status)}`}>
            {order.status}
          </span>
        </div>

        {/* Status timeline */}
        {cancelled ? (
          <div className="flex items-center gap-2 rounded-2xl bg-red-50 text-red-700 px-4 py-3 text-sm font-medium">
            <XIcon className="h-4 w-4 shrink-0" />
            This order was cancelled.
          </div>
        ) : (
          <StatusTimeline status={order.status} />
        )}

        {/* Items */}
        <section>
          <h3 className="text-sm font-semibold text-tg-hint mb-2">Items</h3>
          <div className="space-y-2">
            {order.items.map((it) => (
              <div key={it.id} className="flex items-center gap-3">
                <ProductImage src={it.image_url} alt={it.product_name} className="h-12 w-12 rounded-lg shrink-0" />
                <div className="flex-1 min-w-0">
                  <p className="font-medium truncate">{it.product_name}</p>
                  <p className="text-sm text-tg-hint">
                    {money(it.price)} × {it.quantity}
                  </p>
                </div>
                <span className="font-semibold">{money(it.price * it.quantity)}</span>
              </div>
            ))}
          </div>
        </section>

        {/* Delivery details */}
        <section className="rounded-2xl bg-tg-secondaryBg p-4 space-y-2 text-sm">
          <h3 className="font-semibold">Delivery details</h3>
          <Row label="Name" value={order.customer_name} />
          <Row label="Phone" value={order.phone} />
          <Row label="Address" value={order.address} />
          {order.note && <Row label="Note" value={order.note} />}
        </section>

        {/* Totals */}
        <section className="space-y-1">
          <div className="flex justify-between text-sm text-tg-hint">
            <span>Payment</span>
            <span>Cash on delivery</span>
          </div>
          <div className="flex justify-between text-lg font-bold pt-1 border-t border-black/10">
            <span>Total</span>
            <span>{money(order.total)}</span>
          </div>
        </section>
      </div>
    </Sheet>
  );
}

function StatusTimeline({ status }) {
  const currentIndex = FLOW.indexOf(status);
  return (
    <ol className="relative">
      {FLOW.map((step, i) => {
        const done = i <= currentIndex;
        const isCurrent = i === currentIndex;
        const lastDone = i < currentIndex;
        return (
          <li key={step} className="flex gap-3 pb-5 last:pb-0 relative">
            {/* connector line */}
            {i < FLOW.length - 1 && (
              <span
                className={`absolute left-[11px] top-6 bottom-0 w-0.5 ${
                  lastDone ? "bg-green-500" : "bg-tg-hint/25"
                }`}
              />
            )}
            <span
              className={`relative z-10 h-6 w-6 rounded-full flex items-center justify-center text-xs shrink-0 ${
                done ? "bg-green-500 text-white" : "bg-tg-secondaryBg text-tg-hint"
              } ${isCurrent ? "ring-4 ring-green-500/20" : ""}`}
            >
              {done ? <CheckIcon className="h-3.5 w-3.5" strokeWidth={3} /> : i + 1}
            </span>
            <span className={`text-sm pt-0.5 ${done ? "font-semibold" : "text-tg-hint"}`}>
              {STEP_LABEL[step]}
            </span>
          </li>
        );
      })}
    </ol>
  );
}

function Row({ label, value }) {
  return (
    <div className="flex gap-3">
      <span className="text-tg-hint w-16 shrink-0">{label}</span>
      <span className="flex-1 break-words">{value}</span>
    </div>
  );
}
