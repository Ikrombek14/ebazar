"use client";

import { Suspense, useEffect, useState } from "react";
import Link from "next/link";
import { ShopHeader } from "@/components/ShopHeader";
import { api } from "@/lib/api";
import { som } from "@/lib/cart";
import { useSession } from "@/lib/session";
import type { Order } from "@/lib/types";

const STATUS: Record<Order["status"], string> = {
  new: "Yangi",
  shipping: "Yo'lda",
  delivered: "Yetkazildi",
  cancelled: "Bekor qilindi",
};

export default function OrdersPage() {
  const { token, user } = useSession();
  const [orders, setOrders] = useState<Order[]>([]);
  const [error, setError] = useState("");
  const [loadedToken, setLoadedToken] = useState("");
  const loading = Boolean(token) && loadedToken !== token;

  useEffect(() => {
    if (!token) return;
    api<Order[]>("/orders/my")
      .then((data) => {
        setOrders(data);
        setError("");
      })
      .catch((err: Error) => setError(err.message))
      .finally(() => setLoadedToken(token));
  }, [token]);

  return (
    <>
      <Suspense fallback={<div className="ikat-stripe" aria-hidden="true" />}>
        <ShopHeader />
      </Suspense>
      <main className="mx-auto max-w-4xl flex-1 px-4 sm:px-6 py-8 space-y-6 w-full">
        <h1 className="text-3xl sm:text-4xl">Mening buyurtmalarim</h1>
        {!token ? (
          <div className="surface p-6 space-y-4">
            <p className="text-[var(--muted)]">Buyurtmalarni ko&apos;rish uchun kiring.</p>
            <Link href="/login?next=/orders" className="btn btn-primary">Kirish</Link>
          </div>
        ) : error ? (
          <p className="error-box" role="alert">{error}</p>
        ) : loading ? (
          <p className="text-[var(--muted)]">Yuklanmoqda...</p>
        ) : orders.length === 0 ? (
          <div className="surface p-6 space-y-4">
            <p className="text-[var(--muted)]">Hali buyurtma yo&apos;q, {user?.name}.</p>
            <Link href="/" className="btn btn-primary">Katalogga o&apos;tish</Link>
          </div>
        ) : (
          <ul className="space-y-4 list-none p-0 m-0">
            {orders.map((order) => (
              <li key={order.id} className="surface p-5 space-y-3">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <h2 className="text-xl">Buyurtma #{order.id}</h2>
                  <span className="badge">{STATUS[order.status]}</span>
                </div>
                <ul className="list-none p-0 m-0 text-sm space-y-1">
                  {order.items.map((item, index) => (
                    <li key={`${item.productId}-${index}`} className="flex justify-between gap-3">
                      <span>{item.title} × {item.quantity}</span>
                      <span className="price">{som(item.price * item.quantity)}</span>
                    </li>
                  ))}
                </ul>
                <p className="flex justify-between gap-3 border-t border-[var(--line)] pt-3 font-semibold">
                  <span>Jami</span><span className="price text-[var(--accent)]">{som(order.total)}</span>
                </p>
                <p className="text-xs text-[var(--muted)]">{order.address} · {order.phone}</p>
              </li>
            ))}
          </ul>
        )}
      </main>
    </>
  );
}
