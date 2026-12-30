"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { api } from "@/lib/api";
import { som } from "@/lib/cart";
import { useSession } from "@/lib/session";
import type { Order, OrderStatus } from "@/lib/types";

const NEXT: Partial<Record<OrderStatus, OrderStatus[]>> = {
  new: ["shipping", "cancelled"],
  shipping: ["delivered", "cancelled"],
};

const LABEL: Record<OrderStatus, string> = {
  new: "Yangi",
  shipping: "Yo'lda",
  delivered: "Yetkazildi",
  cancelled: "Bekor qilindi",
};

export default function SellerOrdersPage() {
  const { token, user } = useSession();
  const [orders, setOrders] = useState<Order[]>([]);
  const [error, setError] = useState("");
  const [refresh, setRefresh] = useState(0);
  const [loadedKey, setLoadedKey] = useState("");
  const loadKey = `${token ?? ""}|${refresh}`;
  const loading = Boolean(token) && loadedKey !== loadKey;

  useEffect(() => {
    if (!token) return;
    api<Order[]>("/orders/seller")
      .then((data) => {
        setOrders(data);
        setError("");
      })
      .catch((err: Error) => setError(err.message))
      .finally(() => setLoadedKey(loadKey));
  }, [token, loadKey]);

  async function changeStatus(id: number, status: OrderStatus) {
    setError("");
    try {
      await api<Order>(`/orders/${id}/status`, {
        method: "PATCH",
        body: JSON.stringify({ status }),
      });
      setRefresh((value) => value + 1);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Holat yangilanmadi");
    }
  }

  return (
    <div className="space-y-6">
      <h1 className="text-3xl sm:text-4xl">Sotuvchi buyurtmalari</h1>
      {!token || (user?.role !== "seller" && user?.role !== "admin") ? (
        <div className="surface p-6 space-y-4">
          <p className="text-[var(--muted)]">Bu bo&apos;lim sotuvchilar uchun. Sotuvchi sifatida kiring.</p>
          <Link href="/login?next=/seller/orders" className="btn btn-primary">Kirish</Link>
        </div>
      ) : error ? (
        <p className="error-box" role="alert">{error}</p>
      ) : loading ? (
        <p className="text-[var(--muted)]">Yuklanmoqda...</p>
      ) : orders.length === 0 ? (
        <p className="surface p-6 text-[var(--muted)]">Hali buyurtma yo&apos;q.</p>
      ) : (
        <ul className="space-y-4 list-none p-0 m-0">
          {orders.map((order) => (
            <li key={order.id} className="surface p-5 space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <h2 className="text-xl">Buyurtma #{order.id}</h2>
                <span className="badge">{LABEL[order.status]}</span>
              </div>
              <p className="text-sm">{order.customerName} · {order.phone} · {order.address}</p>
              <ul className="list-none p-0 m-0 text-sm space-y-1">
                {order.items.map((item, index) => (
                  <li key={`${item.productId}-${index}`} className="flex justify-between gap-3">
                    <span>{item.title} × {item.quantity}</span>
                    <span className="price">{som(item.price * item.quantity)}</span>
                  </li>
                ))}
              </ul>
              <p className="font-semibold">Jami: <span className="price text-[var(--accent)]">{som(order.total)}</span></p>
              {(NEXT[order.status] ?? []).length > 0 && (
                <div className="flex flex-wrap gap-2 pt-1">
                  {NEXT[order.status]!.map((status) => (
                    <button
                      key={status}
                      type="button"
                      className={`btn !min-h-9 !text-sm ${status === "cancelled" ? "btn-outline" : "btn-primary"}`}
                      onClick={() => changeStatus(order.id, status)}
                    >
                      {LABEL[status]} qilish
                    </button>
                  ))}
                </div>
              )}
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
