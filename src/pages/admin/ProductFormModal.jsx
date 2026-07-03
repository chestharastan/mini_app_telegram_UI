import { useState } from "react";
import { adminApi } from "../../api";
import { ProductImage } from "../../components/ui";
import { XIcon } from "../../components/icons";

export default function ProductFormModal({ product, categories, onClose, onSaved }) {
  const isEdit = Boolean(product);
  const [form, setForm] = useState({
    name: product?.name || "",
    description: product?.description || "",
    price: product?.price ?? "",
    stock: product?.stock ?? 0,
    category_id: product?.category_id || product?.category?.slug || "",
    image_url: product?.image_url || "",
  });
  const [uploading, setUploading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  const update = (key) => (e) => {
    const value = e.target.type === "checkbox" ? e.target.checked : e.target.value;
    setForm((f) => ({ ...f, [key]: value }));
  };

  async function handleUpload(e) {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploading(true);
    setError("");
    try {
      const { image_url } = await adminApi.uploadImage(file);
      setForm((f) => ({ ...f, image_url }));
    } catch (err) {
      setError(err.message);
    } finally {
      setUploading(false);
    }
  }

  async function save() {
    if (!form.name.trim()) return setError("Name is required.");
    if (form.price === "" || Number(form.price) < 0) return setError("Enter a valid price.");
    setSaving(true);
    setError("");
    const payload = {
      name: form.name.trim(),
      description: form.description,
      price: Number(form.price),
      stock: Number(form.stock) || 0,
      category_id: form.category_id || null,
      image_url: form.image_url || "",
    };
    try {
      if (isEdit) await adminApi.updateProduct(product.id, payload);
      else await adminApi.createProduct(payload);
      onSaved();
    } catch (err) {
      setError(err.message);
    } finally {
      setSaving(false);
    }
  }

  return (
    <Modal title={isEdit ? "Edit product" : "New product"} onClose={onClose}>
      {error && <div className="bg-red-50 text-red-700 text-sm rounded-lg px-3 py-2">{error}</div>}

      <div className="flex items-center gap-4">
        <ProductImage src={form.image_url} alt="" className="h-20 w-20 rounded-xl border" />
        <label className="text-sm">
          <span className="text-blue-600 cursor-pointer underline">
            {uploading ? "Uploading..." : "Upload image"}
          </span>
          <input type="file" accept="image/*" className="hidden" onChange={handleUpload} disabled={uploading} />
        </label>
      </div>

      <Field label="Name">
        <input className={input} value={form.name} onChange={update("name")} />
      </Field>
      <Field label="Description">
        <textarea className={input} rows={3} value={form.description} onChange={update("description")} />
      </Field>
      <div className="grid grid-cols-2 gap-3">
        <Field label="Price ($)">
          <input className={input} type="number" step="0.01" min="0" value={form.price} onChange={update("price")} />
        </Field>
        <Field label="Stock">
          <input className={input} type="number" min="0" value={form.stock} onChange={update("stock")} />
        </Field>
      </div>
      <Field label="Category">
        <select className={input} value={form.category_id} onChange={update("category_id")}>
          <option value="">Select a category</option>
          {categories.map((c) => (
            <option key={c.id} value={c.slug}>
              {c.name}
            </option>
          ))}
        </select>
      </Field>

      <div className="flex justify-end gap-2 pt-2">
        <button onClick={onClose} className="rounded-lg px-4 py-2 text-sm bg-gray-100 hover:bg-gray-200">
          Cancel
        </button>
        <button
          onClick={save}
          disabled={saving || uploading}
          className="rounded-lg px-4 py-2 text-sm bg-blue-600 text-white font-semibold hover:bg-blue-700 disabled:opacity-50"
        >
          {saving ? "Saving..." : "Save"}
        </button>
      </div>
    </Modal>
  );
}

const input = "w-full rounded-lg border border-gray-300 px-3 py-2 outline-none focus:ring-2 focus:ring-blue-500";

function Field({ label, children }) {
  return (
    <label className="block">
      <span className="text-sm text-gray-600 mb-1 block">{label}</span>
      {children}
    </label>
  );
}

export function Modal({ title, children, onClose }) {
  return (
    <div className="fixed inset-0 z-50 flex items-end md:items-center justify-center bg-black/40 p-0 md:p-4" onClick={onClose}>
      <div
        className="bg-white w-full md:max-w-lg rounded-t-2xl md:rounded-2xl p-5 space-y-3 max-h-[90vh] overflow-y-auto"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between">
          <h2 className="text-lg font-bold">{title}</h2>
          <button
            onClick={onClose}
            className="flex h-8 w-8 items-center justify-center rounded-full text-gray-400 transition-colors hover:bg-gray-100 hover:text-gray-600"
            aria-label="Close"
          >
            <XIcon className="h-4 w-4" />
          </button>
        </div>
        {children}
      </div>
    </div>
  );
}
