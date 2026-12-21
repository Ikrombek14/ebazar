// EGASI: Doniyor — ROADMAP.md, 3-vazifa: "Mening buyurtmalarim" (GET /orders/my)
"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import type { Order } from "@/lib/types";
import { useUser } from "@/lib/auth";
import { errorMessage, getMyOrders } from "../seller/_lib/data";
import { OrderCard } from "../seller/_components/OrderCard";
import { Empty, ErrorBox, PageHeader, Spinner, linkButton } from "../seller/_components/ui";

export default function MyOrdersPage() {
  const user = useUser();
  const router = useRouter();
  const [orders, setOrders] = useState<Order[] | null>(null);
  const [error, setError] = useState("");

  useEffect(() => {
    if (user === null) router.replace("/login");
    if (!user) return;
    getMyOrders()
      .then(setOrders)
      .catch((e) => setError(errorMessage(e)));
  }, [user, router]);

  return (
    <div className="flex flex-1 flex-col bg-zinc-50">
    <main className="mx-auto w-full max-w-4xl flex-1 px-4 py-8">
      <Link href="/" className="mb-4 inline-block text-sm text-zinc-500 hover:text-zinc-900">
        ← Xaridni davom ettirish
      </Link>
      <PageHeader title="Mening buyurtmalarim" />

      {error && <ErrorBox>{error}</ErrorBox>}

      {!user || (orders === null && !error) ? (
        <Spinner />
      ) : orders?.length === 0 ? (
        <Empty title="Sizda hali buyurtma yo'q">
          <Link href="/" className={linkButton()}>
            Mahsulotlarni ko&apos;rish
          </Link>
        </Empty>
      ) : (
        <div className="space-y-4">
          {orders?.map((o) => (
            <OrderCard key={o.id} order={o} />
          ))}
        </div>
      )}
    </main>
    </div>
  );
}
