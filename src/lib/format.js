export function money(value) {
  const n = Number(value || 0);
  return `$${n.toFixed(2)}`;
}

export function statusColor(status) {
  return (
    {
      received: "bg-yellow-100 text-yellow-800",
      pending: "bg-yellow-100 text-yellow-800",
      processing: "bg-blue-100 text-blue-800",
      shipped: "bg-purple-100 text-purple-800",
      delivered: "bg-green-100 text-green-800",
      cancelled: "bg-red-100 text-red-800",
    }[status] || "bg-gray-100 text-gray-800"
  );
}

export function formatDate(iso) {
  try {
    return new Date(iso).toLocaleString();
  } catch {
    return iso;
  }
}
