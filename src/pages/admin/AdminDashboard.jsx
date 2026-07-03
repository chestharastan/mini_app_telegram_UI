import { useEffect, useState } from "react";
import { adminApi } from "../../api";
import { money } from "../../lib/format";
import { statusColor } from "../../lib/format";
import { BanknoteIcon, ClockIcon, PackageIcon, ReceiptIcon } from "../../components/icons";

export default function AdminDashboard() {
  const [stats, setStats] = useState(null);
  const [error, setError] = useState("");

  useEffect(() => {
    adminApi
      .dashboard()
      .then(setStats)
      .catch((e) => setError(e.message));
  }, []);

  if (error) return <p className="text-red-600">{error}</p>;
  if (!stats) return <p className="text-gray-500">Loading...</p>;

  const cards = [
    { label: "Total orders", value: stats.total_orders, Icon: ReceiptIcon, tint: "bg-blue-50 text-blue-600" },
    { label: "Revenue", value: money(stats.total_revenue), Icon: BanknoteIcon, tint: "bg-green-50 text-green-600" },
    { label: "Received", value: stats.pending_orders, Icon: ClockIcon, tint: "bg-amber-50 text-amber-600" },
    { label: "Products", value: stats.total_products, Icon: PackageIcon, tint: "bg-violet-50 text-violet-600" },
  ];

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold">Dashboard</h1>

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {cards.map(({ label, value, Icon, tint }) => (
          <div key={label} className="bg-white rounded-2xl p-5 shadow-sm">
            <div className={`flex h-10 w-10 items-center justify-center rounded-xl ${tint}`}>
              <Icon className="h-5 w-5" />
            </div>
            <div className="text-2xl font-bold mt-3">{value}</div>
            <div className="text-gray-500 text-sm">{label}</div>
          </div>
        ))}
      </div>

      <div className="bg-white rounded-2xl p-5 shadow-sm">
        <h2 className="font-semibold mb-3">Orders by status</h2>
        <div className="flex flex-wrap gap-3">
          {Object.entries(stats.orders_by_status).map(([status, count]) => (
            <div key={status} className={`px-3 py-2 rounded-xl ${statusColor(status)}`}>
              <span className="capitalize font-medium">{status}</span>
              <span className="ml-2 font-bold">{count}</span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
