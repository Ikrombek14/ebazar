"use client";

import Link from "next/link";
import { API_ORIGIN } from "@/lib/api";
import { som, setQuantity, useCart } from "@/lib/cart";

export default function CartPage() {
  const cart = useCart();
  const total = cart.reduce((sum, line) => sum + line.price * line.quantity, 0);

  return (
    <div className="space-y-6">
      <h1 className="text-3xl sm:text-4xl">Savat</h1>
      {cart.length === 0 ? (
        <div className="surface p-8 space-y-4">
          <p className="text-[var(--muted)]">Savatingiz bo&apos;sh.</p>
          <Link href="/" className="btn btn-primary">Katalogga o&apos;tish</Link>
        </div>
      ) : (
        <div className="grid gap-6 lg:grid-cols-[1.6fr_1fr] items-start">
          <ul className="surface divide-y divide-[var(--line)] list-none p-0 m-0 overflow-hidden">
            {cart.map((line) => (
              <li key={line.productId} className="p-4 flex flex-wrap items-center gap-4">
                <img
                  src={`${API_ORIGIN}${line.image.startsWith("/") ? line.image : `/${line.image}`}`}
                  alt={line.title}
                  className="w-20 h-20 rounded-lg object-cover bg-[#efe6d3]"
                />
                <div className="flex-1 min-w-40">
                  <Link href={`/products/${line.productId}`} className="font-semibold hover:text-[var(--accent)]">
                    {line.title}
                  </Link>
                  <p className="text-sm text-[var(--muted)]">{som(line.price)} · omborda {line.stock} ta</p>
                </div>
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    className="btn btn-outline !min-h-9 !w-9 !p-0"
                    aria-label={`${line.title} sonini kamaytirish`}
                    onClick={() => setQuantity(line.productId, line.quantity - 1)}
                  >
                    −
                  </button>
                  <span className="w-8 text-center font-semibold tabular-nums">{line.quantity}</span>
                  <button
                    type="button"
                    className="btn btn-outline !min-h-9 !w-9 !p-0"
                    aria-label={`${line.title} sonini oshirish`}
                    disabled={line.quantity >= line.stock}
                    onClick={() => setQuantity(line.productId, line.quantity + 1)}
                  >
                    +
                  </button>
                </div>
                <span className="price w-32 text-right">{som(line.price * line.quantity)}</span>
              </li>
            ))}
          </ul>
          <aside className="surface p-6 space-y-4">
            <h2 className="text-xl">Jami</h2>
            <p className="price text-3xl text-[var(--accent)]">{som(total)}</p>
            <p className="text-sm text-[var(--muted)]">Narx buyurtma paytida bazadan qayta tekshiriladi.</p>
            <Link href="/checkout" className="btn btn-primary w-full">Buyurtma berish</Link>
          </aside>
        </div>
      )}
    </div>
  );
}
