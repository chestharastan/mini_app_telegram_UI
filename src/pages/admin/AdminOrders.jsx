import { useEffect, useState } from "react";
import { adminApi } from "../../api";
import { formatDate, money, statusColor } from "../../lib/format";
import { GlobeIcon, SendIcon } from "../../components/icons";

const STATUSES = ["received", "processing", "shipped", "delivered", "cancelled"];

export default function AdminOrders() {
  const [orders, setOrders] = useState([]);
  const [filter, setFilter] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [expanded, setExpanded] = useState(null);

  function load() {
    setLoading(true);
    adminApi
      .listOrders(filter || undefined)
      .then(setOrders)
      .catch((e) => setError(e.message))
      .finally(() => setLoading(false));
  }

  useEffect(load, [filter]);

  async function changeStatus(order, status) {
    try {
      const updated = await adminApi.updateOrderStatus(order.id, status);
      setOrders((prev) => prev.map((o) => (o.id === order.id ? updated : o)));
    } catch (e) {
      setError(e.message);
    }
  }

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between flex-wrap gap-3">
        <h1 className="text-2xl font-bold">Orders</h1>
        <select
          value={filter}
          onChange={(e) => setFilter(e.target.value)}
          className="rounded-lg border border-gray-300 px-3 py-2 text-sm bg-white"
        >
          <option value="">All statuses</option>
          {STATUSES.map((s) => (
            <option key={s} value={s} className="capitalize">
              {s}
            </option>
          ))}
        </select>
      </div>

      {error && <p className="text-red-600 text-sm">{error}</p>}
      {loading ? (
        <p className="text-gray-500">Loading...</p>
      ) : orders.length === 0 ? (
        <p className="text-gray-500">No orders found.</p>
      ) : (
        <div className="space-y-3">
          {orders.map((order) => (
            <div key={order.id} className="bg-white rounded-2xl shadow-sm p-4">
              <div className="flex items-center justify-between gap-3 flex-wrap">
                <div>
                  <span className="font-bold">#{order.id}</span>
                  <span
                    className={`ml-2 inline-flex items-center gap-1 text-xs px-2 py-0.5 rounded-full font-medium align-middle ${
                      order.channel === "web"
                        ? "bg-amber-100 text-amber-700"
                        : "bg-sky-100 text-sky-700"
                    }`}
                  >
                    {order.channel === "web" ? (
                      <GlobeIcon className="h-3 w-3" />
                    ) : (
                      <SendIcon className="h-3 w-3" />
                    )}
                    {order.channel === "web" ? "Web" : "Telegram"}
                  </span>
                  <span className="ml-2 text-gray-500 text-sm">{formatDate(order.created_at)}</span>
                </div>
                <div className="flex items-center gap-2">
                  <span className={`text-xs px-2 py-1 rounded-full capitalize ${statusColor(order.status)}`}>
                    {order.status}
                  </span>
                  <select
                    value={order.status}
                    onChange={(e) => changeStatus(order, e.target.value)}
                    className="rounded-lg border border-gray-300 px-2 py-1 text-sm bg-white capitalize"
                  >
                    {STATUSES.map((s) => (
                      <option key={s} value={s} className="capitalize">
                        {s}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="mt-2 text-sm text-gray-700">
                <span className="font-medium">{order.customer_name}</span> · {order.phone}
              </div>
              <div className="text-sm text-gray-500">{order.address}</div>
              {order.note && <div className="text-sm text-gray-500 italic">"{order.note}"</div>}

              <button
                onClick={() => setExpanded(expanded === order.id ? null : order.id)}
                className="text-blue-600 text-sm mt-2"
              >
                {expanded === order.id ? "Hide items" : `${order.items.length} item(s) · ${money(order.total)}`}
              </button>

              {expanded === order.id && (
                <div className="mt-2 border-t pt-2 space-y-1">
                  {order.items.map((it) => (
                    <div key={it.id} className="flex justify-between text-sm">
                      <span>
                        {it.product_name} × {it.quantity}
                      </span>
                      <span>{money(it.price * it.quantity)}</span>
                    </div>
                  ))}
                  <div className="flex justify-between font-bold pt-1">
                    <span>Total</span>
                    <span>{money(order.total)}</span>
                  </div>
                </div>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
