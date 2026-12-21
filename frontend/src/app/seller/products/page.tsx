// EGASI: Doniyor — ROADMAP.md, 5-vazifa: jadval + o'chirish
"use client";

import { SellerOnly } from "../_components/SellerShell";
import Link from "next/link";
import { useEffect, useState } from "react";
import type { Product } from "@/lib/types";
import { deleteProduct, errorMessage, formatPrice, getMyProducts, imageUrl } from "../_lib/data";
import { Button, Empty, ErrorBox, PageHeader, Spinner, linkButton } from "../_components/ui";

function SellerProducts() {
  const [products, setProducts] = useState<Product[] | null>(null);
  const [error, setError] = useState("");
  const [deleting, setDeleting] = useState<number | null>(null);

  useEffect(() => {
    getMyProducts()
      .then(setProducts)
      .catch((e) => setError(errorMessage(e)));
  }, []);

  async function onDelete(p: Product) {
    if (!confirm(`"${p.title}" o'chirilsinmi? Buni qaytarib bo'lmaydi.`)) return;
    setDeleting(p.id);
    setError("");
    try {
      await deleteProduct(p.id);
      setProducts((list) => list?.filter((x) => x.id !== p.id) ?? null);
    } catch (e) {
      setError(errorMessage(e));
    } finally {
      setDeleting(null);
    }
  }

  return (
    <>
      <PageHeader
        title="Mening mahsulotlarim"
        action={
          <Link href="/seller/products/new" className={linkButton()}>
            + Yangi mahsulot
          </Link>
        }
      />
      {error && (
        <div className="mb-4">
          <ErrorBox>{error}</ErrorBox>
        </div>
      )}

      {products === null ? (
        !error && <Spinner />
      ) : products.length === 0 ? (
        <Empty title="Hali mahsulot qo'shmagansiz">
          <Link href="/seller/products/new" className={linkButton()}>
            Birinchi mahsulotni qo&apos;shish
          </Link>
        </Empty>
      ) : (
        <div className="overflow-x-auto rounded-xl bg-white ring-1 ring-zinc-200">
          <table className="w-full min-w-[640px] text-left text-sm">
            <thead className="border-b border-zinc-200 bg-zinc-50 text-xs uppercase tracking-wide text-zinc-500">
              <tr>
                <th className="px-4 py-3 font-medium">Mahsulot</th>
                <th className="px-4 py-3 font-medium">Kategoriya</th>
                <th className="px-4 py-3 text-right font-medium">Narxi</th>
                <th className="px-4 py-3 text-right font-medium">Omborda</th>
                <th className="px-4 py-3" />
              </tr>
            </thead>
            <tbody className="divide-y divide-zinc-100">
              {products.map((p) => (
                <tr key={p.id} className="hover:bg-zinc-50">
                  <td className="px-4 py-3">
                    <div className="flex items-center gap-3">
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img src={imageUrl(p.image)} alt="" className="size-12 rounded-lg object-cover ring-1 ring-zinc-200" />
                      <div>
                        <p className="font-medium text-zinc-900">{p.title}</p>
                        <p className="line-clamp-1 text-xs text-zinc-500">{p.description}</p>
                      </div>
                    </div>
                  </td>
                  <td className="px-4 py-3 text-zinc-600">{p.category.name}</td>
                  <td className="whitespace-nowrap px-4 py-3 text-right font-medium tabular-nums text-zinc-900">
                    {formatPrice(p.price)}
                  </td>
                  <td className="px-4 py-3 text-right tabular-nums">
                    <span className={p.stock === 0 ? "font-medium text-red-600" : "text-zinc-700"}>
                      {p.stock === 0 ? "Tugagan" : p.stock}
                    </span>
                  </td>
                  <td className="px-4 py-3">
                    <div className="flex justify-end gap-2">
                      <Link href={`/seller/products/${p.id}/edit`} className={linkButton("secondary")}>
                        Tahrirlash
                      </Link>
                      <Button variant="danger" onClick={() => onDelete(p)} disabled={deleting === p.id}>
                        {deleting === p.id ? "..." : "O'chirish"}
                      </Button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </>
  );
}

export default function Page() {
  return (
    <SellerOnly>
      <SellerProducts />
    </SellerOnly>
  );
}
