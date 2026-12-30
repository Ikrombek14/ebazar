"use client";

import Link from "next/link";
import { useCallback, useEffect, useMemo, useState } from "react";
import { api, API_ORIGIN } from "@/lib/api";
import { som } from "@/lib/cart";
import { useSession } from "@/lib/session";
import type { Product } from "@/lib/types";

export default function SellerProductsPage() {
  const { token, user } = useSession();
  const isSeller = user?.role === "seller" || user?.role === "admin";
  const [products, setProducts] = useState<Product[]>([]);
  const [search, setSearch] = useState("");
  const [error, setError] = useState("");
  const [loadedKey, setLoadedKey] = useState("");
  const loadKey = token ?? "";
  const loading = Boolean(token) && loadedKey !== loadKey;

  const load = useCallback(() => {
    if (!token) return;
    api<Product[]>("/products/mine")
      .then((data) => {
        setProducts(data);
        setError("");
      })
      .catch((err: Error) => setError(err.message))
      .finally(() => setLoadedKey(loadKey));
  }, [token, loadKey]);

  useEffect(load, [load]);

  async function remove(product: Product) {
    if (!window.confirm(`"${product.title}" ni o'chirishni tasdiqlaysizmi?`)) return;
    setError("");
    try {
      await api(`/products/${product.id}`, { method: "DELETE" });
      setProducts((prev) => prev.filter((item) => item.id !== product.id));
    } catch (err) {
      setError(err instanceof Error ? err.message : "O'chirib bo'lmadi");
    }
  }

  const visible = useMemo(() => {
    const query = search.trim().toLowerCase();
    if (!query) return products;
    return products.filter(
      (item) => item.title.toLowerCase().includes(query) || item.category.name.toLowerCase().includes(query)
    );
  }, [products, search]);

  if (!token || !isSeller) {
    return (
      <div className="surface p-6 space-y-4">
        <h1 className="text-3xl">Mening mahsulotlarim</h1>
        <p className="text-[var(--muted)]">Bu bo&apos;lim sotuvchilar uchun. Sotuvchi sifatida kiring.</p>
        <Link href="/login?next=/seller/products" className="btn btn-primary">Kirish</Link>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h1 className="text-3xl sm:text-4xl">Mening mahsulotlarim</h1>
        <div className="flex flex-wrap gap-2">
          <Link href="/seller/products/new" className="btn btn-primary !min-h-9 !text-sm">Mahsulot qo&apos;shish</Link>
          <Link href="/seller/products/import" className="btn btn-outline !min-h-9 !text-sm">Excel&apos;dan yuklash</Link>
          <Link href="/seller/orders" className="btn btn-outline !min-h-9 !text-sm">Buyurtmalar</Link>
        </div>
      </div>

      {error && <p className="error-box" role="alert">{error}</p>}

      <div className="surface p-4 flex flex-wrap items-center justify-between gap-3">
        <input
          type="search"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Nom yoki kategoriya bo'yicha qidirish"
          aria-label="Mahsulot qidirish"
          className="w-full sm:max-w-sm rounded-lg border border-[var(--line)] bg-[var(--card)] px-3 py-2 text-sm"
        />
        <span className="text-sm text-[var(--muted)]">{visible.length} ta mahsulot</span>
      </div>

      {loading ? (
        <p className="text-[var(--muted)]">Yuklanmoqda...</p>
      ) : visible.length === 0 ? (
        <p className="surface p-6 text-[var(--muted)]">
          {products.length === 0
            ? "Mahsulotlar yo'q — birinchi mahsulotni qo'shing yoki Excel'dan yuklang."
            : "Qidiruvga mos mahsulot topilmadi."}
        </p>
      ) : (
        <div className="surface overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="border-b border-[var(--line)] text-[var(--muted)]">
              <tr>
                <th className="p-3">Mahsulot</th>
                <th className="p-3">Kategoriya</th>
                <th className="p-3">Narx</th>
                <th className="p-3">Qoldiq</th>
                <th className="p-3 text-right">Amallar</th>
              </tr>
            </thead>
            <tbody>
              {visible.map((product) => (
                <tr key={product.id} className="border-b border-[var(--line)] last:border-0">
                  <td className="p-3">
                    <div className="flex items-center gap-3">
                      <img
                        src={product.image.startsWith("http") ? product.image : API_ORIGIN + product.image}
                        alt={product.title}
                        className="h-12 w-12 rounded-lg border border-[var(--line)] object-cover"
                      />
                      <span className="font-medium">{product.title}</span>
                    </div>
                  </td>
                  <td className="p-3">{product.category.name}</td>
                  <td className="p-3 price">{som(product.price)}</td>
                  <td className="p-3">
                    <span className={product.stock === 0 ? "text-[var(--accent)] font-semibold" : ""}>
                      {product.stock}
                    </span>
                  </td>
                  <td className="p-3 text-right whitespace-nowrap">
                    <Link href={`/seller/products/${product.id}/edit`} className="btn btn-outline !min-h-8 !px-3 !text-xs">
                      Tahrirlash
                    </Link>{" "}
                    <button
                      type="button"
                      onClick={() => void remove(product)}
                      className="btn btn-outline !min-h-8 !px-3 !text-xs !text-[var(--accent)]"
                    >
                      O&apos;chirish
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
