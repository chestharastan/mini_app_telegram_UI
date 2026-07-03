import { useState } from "react";
import { adminApi } from "../../api";
import { Modal } from "./ProductFormModal";

export default function CategoryManager({ categories, onClose, onChanged }) {
  const [name, setName] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  async function add() {
    if (!name.trim()) return;
    setBusy(true);
    setError("");
    try {
      await adminApi.createCategory(name.trim());
      setName("");
      onChanged();
    } catch (e) {
      setError(e.message);
    } finally {
      setBusy(false);
    }
  }

  async function remove(cat) {
    if (!confirm(`Delete category "${cat.name}"? Products keep existing but lose this category.`)) return;
    try {
      await adminApi.deleteCategory(cat.id);
      onChanged();
    } catch (e) {
      setError(e.message);
    }
  }

  return (
    <Modal title="Categories" onClose={onClose}>
      {error && <div className="bg-red-50 text-red-700 text-sm rounded-lg px-3 py-2">{error}</div>}

      <div className="flex gap-2">
        <input
          className="flex-1 rounded-lg border border-gray-300 px-3 py-2 outline-none focus:ring-2 focus:ring-blue-500"
          placeholder="New category name"
          value={name}
          onChange={(e) => setName(e.target.value)}
          onKeyDown={(e) => e.key === "Enter" && add()}
        />
        <button
          onClick={add}
          disabled={busy}
          className="rounded-lg bg-blue-600 text-white px-4 text-sm font-semibold hover:bg-blue-700 disabled:opacity-50"
        >
          Add
        </button>
      </div>

      <div className="divide-y border rounded-lg">
        {categories.length === 0 && <p className="p-3 text-gray-500 text-sm">No categories yet.</p>}
        {categories.map((c) => (
          <div key={c.id} className="flex items-center justify-between p-3">
            <span>{c.name}</span>
            <button onClick={() => remove(c)} className="text-red-600 text-sm">
              Delete
            </button>
          </div>
        ))}
      </div>
    </Modal>
  );
}
