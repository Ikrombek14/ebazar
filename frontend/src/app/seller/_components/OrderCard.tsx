// EGASI: Doniyor — buyurtma kartochkasi (sotuvchi va xaridor sahifalarida)
import type { ReactNode } from "react";
import type { Order } from "@/lib/types";
import { formatDate, formatPrice } from "../_lib/format";
import { StatusBadge } from "./ui";

export function OrderCard({ order, showCustomer, actions }: { order: Order; showCustomer?: boolean; actions?: ReactNode }) {
  return (
    <article className="rounded-xl bg-white ring-1 ring-zinc-200">
      <header className="flex flex-wrap items-center gap-x-3 gap-y-1 border-b border-zinc-100 px-5 py-3">
        <h2 className="font-semibold text-zinc-900">Buyurtma #{order.id}</h2>
        <StatusBadge status={order.status} />
        <time className="ml-auto text-xs text-zinc-500" dateTime={order.createdAt}>
          {formatDate(order.createdAt)}
        </time>
      </header>

      <div className="grid gap-4 px-5 py-4 md:grid-cols-[1fr_260px]">
        <ul className="space-y-1.5 text-sm">
          {order.items.map((it) => (
            <li key={it.productId} className="flex justify-between gap-4">
              <span className="text-zinc-700">
                {it.title} <span className="text-zinc-400">× {it.quantity}</span>
              </span>
              <span className="whitespace-nowrap tabular-nums text-zinc-600">{formatPrice(it.price * it.quantity)}</span>
            </li>
          ))}
          <li className="flex justify-between gap-4 border-t border-zinc-100 pt-2 font-semibold text-zinc-900">
            <span>Jami</span>
            <span className="tabular-nums">{formatPrice(order.total)}</span>
          </li>
        </ul>

        {showCustomer && (
          <dl className="space-y-1 rounded-lg bg-zinc-50 p-3 text-sm">
            <div>
              <dt className="sr-only">Xaridor</dt>
              <dd className="font-medium text-zinc-900">{order.customerName}</dd>
            </div>
            <div>
              <dt className="sr-only">Telefon</dt>
              <dd>
                <a href={`tel:${order.phone}`} className="text-emerald-700 hover:underline">
                  {order.phone}
                </a>
              </dd>
            </div>
            <div>
              <dt className="sr-only">Manzil</dt>
              <dd className="text-zinc-600">{order.address}</dd>
            </div>
          </dl>
        )}
      </div>

      {actions && <footer className="flex flex-wrap gap-2 border-t border-zinc-100 px-5 py-3">{actions}</footer>}
    </article>
  );
}
