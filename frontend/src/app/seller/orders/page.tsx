// EGASI: Doniyor — ROADMAP.md, 7-vazifa: buyurtmalar + status tugmalari
"use client";

import { SellerOnly } from "../_components/SellerShell";
import { useEffect, useState } from "react";
import type { Order, OrderStatus } from "@/lib/types";
import { errorMessage, getSellerOrders, NEXT_STATUS, STATUS_LABEL, updateOrderStatus } from "../_lib/data";
import { OrderCard } from "../_components/OrderCard";
import { Button, Empty, ErrorBox, PageHeader, Spinner } from "../_components/ui";

type Filter = "all" | OrderStatus;
const FILTERS: Filter[] = ["all", "new", "shipping", "delivered", "cancelled"];

const ACTION_LABEL: Record<OrderStatus, string> = {
  new: "",
  shipping: "Yo'lga chiqarish",
  delivered: "Yetkazildi deb belgilash",
  cancelled: "Bekor qilish",
};

function SellerOrders() {
  const [orders, setOrders] = useState<Order[] | null>(null);
  const [filter, setFilter] = useState<Filter>("all");
  const [busy, setBusy] = useState<number | null>(null);
  const [error, setError] = useState("");

  useEffect(() => {
    getSellerOrders()
      .then(setOrders)
      .catch((e) => setError(errorMessage(e)));
  }, []);

  async function changeStatus(order: Order, status: OrderStatus) {
    if (status === "cancelled" && !confirm(`Buyurtma #${order.id} bekor qilinsinmi?`)) return;
    setBusy(order.id);
    setError("");
    try {
      const updated = await updateOrderStatus(order.id, status);
      setOrders((list) => list?.map((o) => (o.id === updated.id ? updated : o)) ?? null);
    } catch (e) {
      setError(errorMessage(e));
    } finally {
      setBusy(null);
    }
  }

  const count = (f: Filter) => (orders ?? []).filter((o) => f === "all" || o.status === f).length;
  const visible = (orders ?? []).filter((o) => filter === "all" || o.status === filter);

  return (
    <>
      <PageHeader title="Kelgan buyurtmalar" />

      <div className="mb-5 flex flex-wrap gap-2" role="tablist">
        {FILTERS.map((f) => (
          <button
            key={f}
            role="tab"
            aria-selected={filter === f}
            onClick={() => setFilter(f)}
            className={`rounded-full px-3.5 py-1.5 text-sm font-medium transition-colors ${
              filter === f ? "bg-zinc-900 text-white" : "bg-white text-zinc-600 ring-1 ring-zinc-200 hover:bg-zinc-100"
            }`}
          >
            {f === "all" ? "Hammasi" : STATUS_LABEL[f]}
            {orders && <span className="ml-1.5 opacity-60">{count(f)}</span>}
          </button>
        ))}
      </div>

      {error && (
        <div className="mb-4">
          <ErrorBox>{error}</ErrorBox>
        </div>
      )}

      {orders === null ? (
        !error && <Spinner />
      ) : visible.length === 0 ? (
        <Empty title={filter === "all" ? "Hali buyurtma kelmagan" : "Bu holatda buyurtma yo'q"} />
      ) : (
        <div className="space-y-4">
          {visible.map((o) => (
            <OrderCard
              key={o.id}
              order={o}
              showCustomer
              actions={
                NEXT_STATUS[o.status].length > 0 &&
                NEXT_STATUS[o.status].map((s) => (
                  <Button
                    key={s}
                    variant={s === "cancelled" ? "danger" : "primary"}
                    disabled={busy === o.id}
                    onClick={() => changeStatus(o, s)}
                  >
                    {ACTION_LABEL[s]}
                  </Button>
                ))
              }
            />
          ))}
        </div>
      )}
    </>
  );
}

export default function Page() {
  return (
    <SellerOnly>
      <SellerOrders />
    </SellerOnly>
  );
}
