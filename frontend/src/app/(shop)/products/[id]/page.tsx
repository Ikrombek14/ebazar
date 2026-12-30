"use client";

import { Suspense, useEffect, useState } from "react";
import Link from "next/link";
import { useParams } from "next/navigation";
import { API_ORIGIN, api } from "@/lib/api";
import { addToCart, som } from "@/lib/cart";
import type { Product } from "@/lib/types";

function ProductContent() {
  const params = useParams<{ id: string }>();
  const [product, setProduct] = useState<Product | null>(null);
  const [error, setError] = useState("");
  const [added, setAdded] = useState(false);

  useEffect(() => {
    api<Product>(`/products/${params.id}`)
      .then((data) => {
        setProduct(data);
        setError("");
      })
      .catch((err: Error) => setError(err.message));
  }, [params.id]);

  if (error) return <p className="error-box" role="alert">{error}</p>;
  if (!product) return <p className="text-[var(--muted)]">Yuklanmoqda...</p>;

  return (
    <div className="space-y-6">
      <Link href="/" className="text-sm font-semibold text-[var(--leaf)] hover:underline">
        ← Katalogga qaytish
      </Link>
      <article className="surface p-6 sm:p-8 grid gap-8 md:grid-cols-2">
        <div className="bg-[#efe6d3] rounded-xl overflow-hidden aspect-square">
          <img
            src={`${API_ORIGIN}${product.image.startsWith("/") ? product.image : `/${product.image}`}`}
            alt={product.title}
            className="w-full h-full object-cover"
          />
        </div>
        <div className="space-y-5">
          <span className="badge">{product.category.name}</span>
          <h1 className="text-3xl sm:text-4xl">{product.title}</h1>
          <p className="text-2xl price text-[var(--accent)]">{som(product.price)}</p>
          <p className="text-[var(--muted)]">{product.description || "Tavsif yo'q"}</p>
          <dl className="grid grid-cols-2 gap-3 border-y border-[var(--line)] py-4 text-sm">
            <div><dt className="text-[var(--muted)]">Sotuvchi</dt><dd className="font-semibold m-0">{product.seller.name}</dd></div>
            <div><dt className="text-[var(--muted)]">Omborda</dt><dd className="font-semibold m-0">{product.stock} ta</dd></div>
          </dl>
          <div className="flex flex-wrap gap-3">
            <button
              type="button"
              className="btn btn-primary"
              disabled={product.stock < 1}
              onClick={() => {
                addToCart(product);
                setAdded(true);
              }}
            >
              {product.stock < 1 ? "Tugagan" : "Savatga qo'shish"}
            </button>
            <Link href="/cart" className="btn btn-outline">Savatni ko&apos;rish</Link>
          </div>
          {added && <p className="text-sm text-[var(--leaf)] font-semibold" role="status">Savatga qo&apos;shildi.</p>}
        </div>
      </article>
    </div>
  );
}

export default function ProductPage() {
  return (
    <Suspense fallback={<p className="text-[var(--muted)]">Yuklanmoqda...</p>}>
      <ProductContent />
    </Suspense>
  );
}
