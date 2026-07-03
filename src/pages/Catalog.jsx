import { useEffect, useMemo, useRef, useState } from "react";
import { Link } from "react-router-dom";
import { api } from "../api";
import { useCart } from "../store/cart";
import { money } from "../lib/format";
import { flyToCart } from "../lib/flyToCart";
import { hapticImpact } from "../telegram";
import { EmptyState, ErrorBox, Spinner } from "../components/ui";
import { SearchIcon } from "../components/icons";

const PRODUCT_PAGE_SIZE = 100;

export default function Catalog() {
  const [activeBrand, setActiveBrand] = useState(null);
  const [query, setQuery] = useState("");
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const { addItem, items: cartItems } = useCart();

  const cartQty = useMemo(
    () => Object.fromEntries(cartItems.map((i) => [i.id, i.quantity])),
    [cartItems]
  );

  // Load the catalog once, then filter locally by brand/search.
  useEffect(() => {
    let cancelled = false;
    setLoading(true);

    async function loadProducts() {
      try {
        const first = await api.listProducts({ page: 1, pageSize: PRODUCT_PAGE_SIZE });
        const all = [...first.items];
        const pageCount = Math.ceil(first.total / PRODUCT_PAGE_SIZE);

        for (let page = 2; page <= pageCount; page += 1) {
          const next = await api.listProducts({ page, pageSize: PRODUCT_PAGE_SIZE });
          all.push(...next.items);
        }

        if (cancelled) return;
        setProducts(all);
        setError("");
      } catch (e) {
        if (!cancelled) setError(e.message);
      } finally {
        if (!cancelled) setLoading(false);
      }
    }

    loadProducts();
    return () => {
      cancelled = true;
    };
  }, []);

  const brandOptions = useMemo(() => {
    const brands = products.map((p) => (p.brand || "").trim()).filter(Boolean);
    return [...new Set(brands)].sort((a, b) => a.localeCompare(b));
  }, [products]);

  const visibleProducts = useMemo(() => {
    const term = query.trim().toLowerCase();
    return products.filter((p) => {
      const brand = (p.brand || "").trim();
      const matchesBrand = !activeBrand || brand === activeBrand;
      const searchText = [p.name, p.brand, p.category?.name].filter(Boolean).join(" ").toLowerCase();
      const matchesSearch = !term || searchText.includes(term);
      return matchesBrand && matchesSearch;
    });
  }, [products, query, activeBrand]);

  // Group products into per-category rows, preserving API order.
  const sections = useMemo(() => {
    const map = new Map();
    for (const p of visibleProducts) {
      const key = p.category?.name || "Other";
      if (!map.has(key)) map.set(key, []);
      map.get(key).push(p);
    }
    return [...map.entries()].map(([name, items]) => ({ name, items }));
  }, [visibleProducts]);

  function handleAdd(product, e) {
    addItem(product, 1);
    hapticImpact("light");
    flyToCart(e.currentTarget, product.image_url);
  }

  return (
    <div className="mx-auto max-w-6xl">
      <header className="sticky top-0 z-10 bg-tg-bg/95 backdrop-blur px-4 pt-4 pb-2 space-y-3 md:static md:bg-transparent md:px-6 md:pt-8">
        <div className="relative md:max-w-md">
          <SearchIcon className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-tg-hint" />
          <input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search products"
            className="w-full rounded-2xl bg-tg-secondaryBg pl-10 pr-4 py-2.5 outline-none placeholder:text-tg-hint focus:ring-2 focus:ring-tg-link/40 transition-shadow"
          />
        </div>
        <div className="flex gap-2 overflow-x-auto pb-1 -mx-1 px-1 [-ms-overflow-style:none] [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
          <Chip active={!activeBrand} onClick={() => setActiveBrand(null)}>
            All
          </Chip>
          {brandOptions.map((brand) => (
            <Chip key={brand} active={activeBrand === brand} onClick={() => setActiveBrand(brand)}>
              {brand}
            </Chip>
          ))}
        </div>
      </header>

      <ErrorBox message={error} />

      {loading ? (
        <Spinner />
      ) : visibleProducts.length === 0 ? (
        <EmptyState icon={SearchIcon} title="No products found" subtitle="Try a different search or brand." />
      ) : (
        <main className="pb-8 pt-4">
          <p className="mb-3.5 mt-0 px-4 text-[13px] text-tg-hint md:px-6">
            {visibleProducts.length} product{visibleProducts.length !== 1 ? "s" : ""}
          </p>
          <div className="flex flex-col gap-8">
            {sections.map((s) => (
              <CategoryRow
                key={s.name}
                title={s.name}
                products={s.items}
                cartQty={cartQty}
                onAdd={handleAdd}
              />
            ))}
          </div>
        </main>
      )}
    </div>
  );
}

function CategoryRow({ title, products, cartQty, onAdd }) {
  const scrollerRef = useRef(null);
  const [canLeft, setCanLeft] = useState(false);
  const [canRight, setCanRight] = useState(false);

  const updateArrows = () => {
    const el = scrollerRef.current;
    if (!el) return;
    setCanLeft(el.scrollLeft > 4);
    setCanRight(el.scrollLeft < el.scrollWidth - el.clientWidth - 4);
  };

  useEffect(() => {
    updateArrows();
    const el = scrollerRef.current;
    if (!el) return;
    el.addEventListener("scroll", updateArrows, { passive: true });
    window.addEventListener("resize", updateArrows);
    return () => {
      el.removeEventListener("scroll", updateArrows);
      window.removeEventListener("resize", updateArrows);
    };
  }, [products]);

  const scroll = (dir) => {
    scrollerRef.current?.scrollBy({ left: dir === "right" ? 472 : -472, behavior: "smooth" });
  };

  return (
    <section>
      <div className="mb-3 flex items-center gap-3 px-4 md:px-6">
        <h2 className="text-[15px] font-semibold text-tg-text">{title}</h2>
        <span className="text-[12px] text-tg-hint">
          {products.length} item{products.length !== 1 ? "s" : ""}
        </span>
        <div className="h-px flex-1 bg-black/10 dark:bg-white/10" />
      </div>

      <div
        ref={scrollerRef}
        className="flex gap-4 overflow-x-auto px-4 pb-2 md:px-6 [-ms-overflow-style:none] [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
      >
        {products.map((p) => (
          <div key={p.id} className="w-[220px] flex-none">
            <ProductCard product={p} qtyInCart={cartQty[p.id] ?? 0} onAdd={onAdd} />
          </div>
        ))}
      </div>

      {(canLeft || canRight) && (
        <div className="mt-3 flex items-center gap-2 px-4 md:px-6">
          <ArrowButton dir="left" onClick={() => scroll("left")} disabled={!canLeft} />
          <ArrowButton dir="right" onClick={() => scroll("right")} disabled={!canRight} />
        </div>
      )}
    </section>
  );
}

function ArrowButton({ dir, onClick, disabled }) {
  return (
    <button
      type="button"
      onClick={onClick}
      disabled={disabled}
      aria-label={dir === "left" ? "Scroll left" : "Scroll right"}
      className="flex h-8 w-8 items-center justify-center rounded-full border border-slate-200 bg-white text-slate-700 shadow-sm transition hover:border-slate-300 hover:bg-slate-50 active:scale-95 disabled:cursor-not-allowed disabled:opacity-30"
    >
      <svg
        width="14"
        height="14"
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="2.2"
        strokeLinecap="round"
        strokeLinejoin="round"
        aria-hidden="true"
      >
        {dir === "left" ? <path d="m15 18-6-6 6-6" /> : <path d="m9 18 6-6-6-6" />}
      </svg>
    </button>
  );
}

function ProductCard({ product, qtyInCart, onAdd }) {
  const [imgFailed, setImgFailed] = useState(false);
  const out = product.stock <= 0;
  const label = out ? "Unavailable" : qtyInCart > 0 ? `×${qtyInCart} in cart` : "Add +";

  return (
    <article
      aria-label={product.name}
      className="group flex min-h-[410px] min-w-0 flex-col overflow-hidden rounded-lg border border-slate-200 bg-white shadow-sm transition hover:-translate-y-0.5 hover:border-slate-300 hover:shadow-[0_8px_24px_rgba(15,23,42,0.08)]"
    >
      <Link
        to={`/product/${product.id}`}
        className="relative block h-[252px] flex-none overflow-hidden bg-slate-900"
      >
        {product.category && (
          <span className="absolute left-2.5 top-2.5 z-20 rounded-full border border-white/40 bg-white/20 px-2.5 py-1.5 text-[11px] font-semibold capitalize leading-none text-white/90 shadow-[0_4px_14px_rgba(15,23,42,0.14)] backdrop-blur-md">
            {product.category.name}
          </span>
        )}
        {product.image_url && !imgFailed ? (
          <img
            src={product.image_url}
            alt={product.name}
            onError={() => setImgFailed(true)}
            className="absolute inset-0 block h-full w-full object-cover transition-transform duration-200 group-hover:scale-[1.04]"
          />
        ) : (
          <div
            className="absolute inset-0 block h-full w-full bg-slate-100 bg-[linear-gradient(135deg,rgba(99,102,241,0.18),rgba(20,184,166,0.16))]"
            aria-hidden="true"
          />
        )}
        <div
          className="pointer-events-none absolute inset-0 z-10 bg-gradient-to-b from-slate-900/[0.02] via-slate-900/30 to-slate-900/80"
          aria-hidden="true"
        />
        <span
          className="absolute bottom-5 right-2.5 z-20 rounded-full border border-white/35 bg-white/20 px-3 py-2 text-[11px] font-semibold leading-none text-white shadow-[0_4px_14px_rgba(15,23,42,0.14)] backdrop-blur-md"
          aria-label={`Price: ${money(product.price)}`}
        >
          {money(product.price)}
        </span>
      </Link>

      <div className="relative z-20 flex flex-1 flex-col gap-[9px] bg-white p-4">
        <div className="flex items-start gap-2">
          <Link to={`/product/${product.id}`} className="min-w-0 flex-1">
            <h3 className="m-0 line-clamp-2 text-[15px] font-semibold leading-[1.3] text-slate-900">
              {product.name}
            </h3>
          </Link>
        </div>
        <p className="m-0 flex-1 line-clamp-3 text-[13px] leading-[1.45] text-slate-500">
          {product.description}
        </p>
        <div className="mt-auto flex items-center justify-between gap-3 pt-0.5">
          <div className="flex min-w-0 items-center gap-2.5 text-xs font-medium text-slate-500">
            <span className="inline-flex min-w-0 items-center gap-1">
              <svg
                className="flex-none text-slate-400"
                width="14"
                height="14"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.8"
                strokeLinecap="round"
                strokeLinejoin="round"
                aria-hidden="true"
              >
                <path d="M21 8.5 12 3 3 8.5l9 5.5 9-5.5Z" />
                <path d="M3 8.5v7L12 21l9-5.5v-7" />
                <path d="M12 14v7" />
              </svg>
              {product.stock}
            </span>
            {product.category && (
              <span className="inline-flex min-w-0 items-center gap-1 overflow-hidden text-ellipsis whitespace-nowrap capitalize">
                <svg
                  className="flex-none text-slate-400"
                  width="14"
                  height="14"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="1.8"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  aria-hidden="true"
                >
                  <rect x="3" y="3" width="7" height="7" rx="1" />
                  <rect x="14" y="3" width="7" height="7" rx="1" />
                  <rect x="3" y="14" width="7" height="7" rx="1" />
                  <rect x="14" y="14" width="7" height="7" rx="1" />
                </svg>
                {product.category.name}
              </span>
            )}
          </div>
          <button
            type="button"
            onClick={(e) => onAdd(product, e)}
            disabled={out}
            aria-label={`Add ${product.name} to cart`}
            className="min-h-8 flex-none rounded-full border border-slate-300 bg-white px-3.5 text-xs font-semibold leading-none text-slate-900 shadow-sm transition hover:border-slate-400 hover:bg-slate-50 active:scale-95 disabled:cursor-not-allowed disabled:opacity-55 disabled:hover:border-slate-300 disabled:hover:bg-white"
          >
            {label}
          </button>
        </div>
      </div>
    </article>
  );
}

function Chip({ active, onClick, children }) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-pressed={active}
      className={`shrink-0 rounded-full px-4 py-[7px] text-[13px] font-semibold tracking-[-0.01em] transition-all duration-200 active:scale-95 ${
        active
          ? "bg-tg-button text-tg-buttonText"
          : "bg-tg-secondaryBg text-tg-text hover:opacity-80"
      }`}
    >
      {children}
    </button>
  );
}
