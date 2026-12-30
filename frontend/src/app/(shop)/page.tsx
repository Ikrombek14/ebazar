"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { API_ORIGIN, api } from "@/lib/api";
import { addToCart, som } from "@/lib/cart";
import type { Category, Product } from "@/lib/types";

export default function CatalogPage() {
  const [categories, setCategories] = useState<Category[]>([]);
  const [products, setProducts] = useState<Product[]>([]);
  const [category, setCategory] = useState("");
  const [search, setSearch] = useState("");
  const [loadedKey, setLoadedKey] = useState("");
  const [error, setError] = useState("");
  const queryKey = `${category}|${search.trim()}`;
  const loading = loadedKey !== queryKey;

  useEffect(() => {
    api<Category[]>("/categories")
      .then(setCategories)
      .catch((err: Error) => setError(err.message));
  }, []);

  useEffect(() => {
    const params = new URLSearchParams();
    if (category) params.set("category", category);
    if (search.trim()) params.set("search", search.trim());
    const timer = setTimeout(() => {
      api<Product[]>(`/products${params.size ? `?${params}` : ""}`)
        .then((data) => {
          setProducts(data);
          setError("");
        })
        .catch((err: Error) => setError(err.message))
        .finally(() => setLoadedKey(queryKey));
    }, 180);
    return () => clearTimeout(timer);
  }, [category, search, queryKey]);

  return (
    <div className="space-y-8">
      <section className="surface relative overflow-hidden p-6 sm:p-10 grid gap-6 md:grid-cols-[1.4fr_1fr] md:items-end">
        <div className="space-y-4">
          <p className="text-xs font-semibold uppercase tracking-[0.2em] text-[var(--leaf)]">
            Xarid qilish · 1-qadam
          </p>
          <h1 className="text-4xl sm:text-5xl md:text-6xl text-[var(--ink)]">
            Bozor ko&apos;chasi, endi ekranda
          </h1>
          <p className="max-w-xl text-[var(--muted)]">
            Kategoriya tanlang yoki mahsulot qidiring, savatga soling va yetkazib berish manzilini yozing.
          </p>
          <label className="field max-w-lg" htmlFor="catalog-search">
            Mahsulot qidirish
            <input
              id="catalog-search"
              type="search"
              value={search}
              onChange={(event) => setSearch(event.target.value)}
              placeholder="Masalan: olma, sut, kivi"
              autoComplete="off"
            />
          </label>
        </div>
        <div className="border-l-0 md:border-l md:border-[var(--line)] md:pl-8 space-y-3">
          <h2 className="text-xl">Kategoriyalar</h2>
          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              onClick={() => setCategory("")}
              className={`btn !min-h-9 !px-4 !text-sm ${category === "" ? "btn-primary" : "btn-outline"}`}
            >
              Hammasi
            </button>
            {categories.map((item) => (
              <button
                key={item.id}
                type="button"
                onClick={() => setCategory(String(item.id))}
                className={`btn !min-h-9 !px-4 !text-sm ${category === String(item.id) ? "btn-primary" : "btn-outline"}`}
              >
                {item.name}
              </button>
            ))}
          </div>
        </div>
      </section>

      {error && <p className="error-box" role="alert">API bilan bog&apos;lanib bo&apos;lmadi: {error}</p>}

      <section aria-labelledby="products-heading" className="space-y-4">
        <div className="flex items-baseline justify-between gap-4">
          <h2 id="products-heading" className="text-2xl">Mahsulotlar</h2>
          <span className="text-sm text-[var(--muted)]">{products.length} ta</span>
        </div>

        {loading ? (
          <p className="text-[var(--muted)]">Yuklanmoqda...</p>
        ) : products.length === 0 ? (
          <p className="surface p-6 text-[var(--muted)]">Bu shart bo&apos;yicha mahsulot topilmadi.</p>
        ) : (
          <ul className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5 list-none p-0 m-0">
            {products.map((product) => (
              <li key={product.id} className="surface overflow-hidden flex flex-col">
                <Link href={`/products/${product.id}`} className="block bg-[#efe6d3] aspect-[4/3]">
                  <img
                    src={`${API_ORIGIN}${product.image.startsWith("/") ? product.image : `/${product.image}`}`}
                    alt={product.title}
                    className="w-full h-full object-cover"
                    loading="lazy"
                  />
                </Link>
                <div className="p-4 flex flex-col flex-1 gap-2">
                  <span className="text-xs text-[var(--muted)]">{product.category.name}</span>
                  <h3 className="text-lg leading-snug">
                    <Link href={`/products/${product.id}`} className="hover:text-[var(--accent)]">
                      {product.title}
                    </Link>
                  </h3>
                  <p className="text-sm text-[var(--muted)] line-clamp-2 flex-1">{product.description}</p>
                  <div className="flex items-center justify-between gap-2 pt-2">
                    <span className="price text-lg">{som(product.price)}</span>
                    <button
                      type="button"
                      className="btn btn-primary !min-h-9 !px-3 !text-sm"
                      disabled={product.stock < 1}
                      onClick={() => addToCart(product)}
                    >
                      {product.stock < 1 ? "Tugagan" : "Savatga"}
                    </button>
                  </div>
                  <span className="text-xs text-[var(--muted)]">Omborda: {product.stock} ta</span>
                </div>
              </li>
            ))}
          </ul>
        )}
      </section>
    </div>
  );
}
