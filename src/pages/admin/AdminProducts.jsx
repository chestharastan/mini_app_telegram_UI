import { useEffect, useState } from "react";
import { adminApi } from "../../api";
import { money } from "../../lib/format";
import { ProductImage } from "../../components/ui";
import ProductFormModal from "./ProductFormModal";
import CategoryManager from "./CategoryManager";

export default function AdminProducts() {
  const [products, setProducts] = useState([]);
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [editing, setEditing] = useState(null); // product object or {} for new
  const [showCategories, setShowCategories] = useState(false);

  function loadProducts() {
    setLoading(true);
    adminApi
      .listProducts()
      .then((res) => setProducts(res.items))
      .catch((e) => setError(e.message))
      .finally(() => setLoading(false));
  }

  function loadCategories() {
    adminApi.listCategories().then(setCategories).catch(() => {});
  }

  useEffect(() => {
    loadProducts();
    loadCategories();
  }, []);

  async function remove(product) {
    if (!confirm(`Delete "${product.name}"? This cannot be undone.`)) return;
    try {
      await adminApi.deleteProduct(product.id);
      setProducts((prev) => prev.filter((p) => p.id !== product.id));
    } catch (e) {
      setError(e.message);
    }
  }

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between flex-wrap gap-3">
        <h1 className="text-2xl font-bold">Products</h1>
        <div className="flex gap-2">
          <button
            onClick={() => setShowCategories(true)}
            className="rounded-lg bg-gray-200 px-4 py-2 text-sm font-semibold hover:bg-gray-300"
          >
            Categories
          </button>
          <button
            onClick={() => setEditing({})}
            className="rounded-lg bg-blue-600 text-white px-4 py-2 text-sm font-semibold hover:bg-blue-700"
          >
            + New product
          </button>
        </div>
      </div>

      {error && <p className="text-red-600 text-sm">{error}</p>}

      {loading ? (
        <p className="text-gray-500">Loading...</p>
      ) : (
        <div className="bg-white rounded-2xl shadow-sm overflow-hidden divide-y">
          {products.length === 0 && <p className="p-6 text-gray-500">No products yet.</p>}
          {products.map((p) => (
            <div key={p.id} className="flex items-center gap-3 p-3">
              <ProductImage src={p.image_url} alt={p.name} className="h-14 w-14 rounded-lg shrink-0" />
              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-2">
                  <span className="font-medium truncate">{p.name}</span>
                </div>
                <div className="text-sm text-gray-500">
                  {money(p.price)} · stock {p.stock}
                  {p.category && ` · ${p.category.name}`}
                </div>
              </div>
              <button onClick={() => setEditing(p)} className="text-blue-600 text-sm px-2">
                Edit
              </button>
              <button onClick={() => remove(p)} className="text-red-600 text-sm px-2">
                Delete
              </button>
            </div>
          ))}
        </div>
      )}

      {editing && (
        <ProductFormModal
          product={editing.id ? editing : null}
          categories={categories}
          onClose={() => setEditing(null)}
          onSaved={() => {
            setEditing(null);
            loadProducts();
          }}
        />
      )}

      {showCategories && (
        <CategoryManager
          categories={categories}
          onClose={() => setShowCategories(false)}
          onChanged={loadCategories}
        />
      )}
    </div>
  );
}
