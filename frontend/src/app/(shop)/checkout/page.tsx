"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { api } from "@/lib/api";
import { clearCart, som, useCart } from "@/lib/cart";
import { useSession } from "@/lib/session";
import type { Order } from "@/lib/types";

export default function CheckoutPage() {
  const router = useRouter();
  const cart = useCart();
  const { token, user } = useSession();
  const [name, setName] = useState(user?.name ?? "");
  const [phone, setPhone] = useState(user?.phone ?? "");
  const [address, setAddress] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const total = cart.reduce((sum, line) => sum + line.price * line.quantity, 0);

  async function submit(event: React.FormEvent) {
    event.preventDefault();
    setBusy(true);
    setError("");
    try {
      const order = await api<Order>("/orders", {
        method: "POST",
        body: JSON.stringify({
          customerName: name,
          phone,
          address,
          items: cart.map((line) => ({ productId: line.productId, quantity: line.quantity })),
        }),
      });
      clearCart();
      router.push(`/checkout/success?order=${order.id}`);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Buyurtma yuborilmadi");
    } finally {
      setBusy(false);
    }
  }

  if (!token) {
    return (
      <div className="surface p-8 max-w-xl space-y-4">
        <h1 className="text-3xl">Kirish kerak</h1>
        <p className="text-[var(--muted)]">Buyurtma berish uchun akkauntingizga kiring yoki ro&apos;yxatdan o&apos;ting.</p>
        <div className="flex flex-wrap gap-3">
          <Link href="/login?next=/checkout" className="btn btn-primary">Kirish</Link>
          <Link href="/register?next=/checkout" className="btn btn-outline">Ro&apos;yxatdan o&apos;tish</Link>
        </div>
      </div>
    );
  }

  if (cart.length === 0) {
    return (
      <div className="surface p-8 max-w-xl space-y-4">
        <h1 className="text-3xl">Savat bo&apos;sh</h1>
        <Link href="/" className="btn btn-primary">Katalogga o&apos;tish</Link>
      </div>
    );
  }

  return (
    <div className="space-y-6 max-w-3xl">
      <h1 className="text-3xl sm:text-4xl">Buyurtma berish</h1>
      <form onSubmit={submit} className="surface p-6 sm:p-8 space-y-5">
        <label className="field" htmlFor="checkout-name">
          Ismingiz
          <input id="checkout-name" required value={name} onChange={(e) => setName(e.target.value)} placeholder="Ali Valiyev" />
        </label>
        <label className="field" htmlFor="checkout-phone">
          Telefon (+998901234567)
          <input id="checkout-phone" required value={phone} onChange={(e) => setPhone(e.target.value)} placeholder="+998901234567" />
        </label>
        <label className="field" htmlFor="checkout-address">
          Yetkazib berish manzili
          <input id="checkout-address" required value={address} onChange={(e) => setAddress(e.target.value)} placeholder="Toshkent, Chilonzor 5-kvartal" />
        </label>

        <div className="border-y border-[var(--line)] py-4 space-y-2">
          <h2 className="text-lg">Savat tarkibi</h2>
          <ul className="list-none p-0 m-0 space-y-1 text-sm">
            {cart.map((line) => (
              <li key={line.productId} className="flex justify-between gap-3">
                <span>{line.title} × {line.quantity}</span>
                <span className="price">{som(line.price * line.quantity)}</span>
              </li>
            ))}
          </ul>
          <p className="flex justify-between gap-3 pt-2 font-semibold">
            <span>Jami</span><span className="price text-[var(--accent)]">{som(total)}</span>
          </p>
        </div>

        {error && <p className="error-box" role="alert">{error}</p>}
        <button type="submit" className="btn btn-primary w-full" disabled={busy}>
          {busy ? "Yuborilmoqda..." : "Buyurtmani tasdiqlash"}
        </button>
        <p className="text-xs text-[var(--muted)]">To&apos;lov hozircha naqd / sandbox rejimda.</p>
      </form>
    </div>
  );
}
