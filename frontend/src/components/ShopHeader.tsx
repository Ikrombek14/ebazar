"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useCart } from "@/lib/cart";
import { clearSession, useSession } from "@/lib/session";

export function ShopHeader() {
  const cart = useCart();
  const { user, token } = useSession();
  const pathname = usePathname();
  const count = cart.reduce((sum, line) => sum + line.quantity, 0);

  return (
    <header>
      <div className="ikat-stripe" aria-hidden="true" />
      <div className="mx-auto max-w-6xl px-4 sm:px-6 py-4 flex flex-wrap items-center gap-4 justify-between border-b border-[var(--line)]">
        <Link href="/" className="flex items-baseline gap-3" aria-label="Ebazar bosh sahifa">
          <span className="font-[family-name:var(--font-display)] text-3xl font-bold tracking-tight text-[var(--accent)]">
            Ebazar
          </span>
          <span className="hidden sm:inline text-xs uppercase tracking-[0.18em] text-[var(--muted)]">
            Toshkent bozori
          </span>
        </Link>

        <nav aria-label="Asosiy menyu" className="flex flex-wrap items-center gap-2 sm:gap-4 text-sm font-semibold">
          <Link href="/" className={pathname === "/" ? "text-[var(--accent)]" : "hover:text-[var(--accent)]"}>
            Katalog
          </Link>
          <Link href="/cart" className={pathname === "/cart" ? "text-[var(--accent)]" : "hover:text-[var(--accent)]"}>
            Savat{count > 0 ? ` (${count})` : ""}
          </Link>
          {token && (
            <Link href="/orders" className={pathname === "/orders" ? "text-[var(--accent)]" : "hover:text-[var(--accent)]"}>
              Buyurtmalar
            </Link>
          )}
          {(user?.role === "seller" || user?.role === "admin") && (
            <Link href="/seller/orders" className={pathname === "/seller/orders" ? "text-[var(--accent)]" : "hover:text-[var(--accent)]"}>
              Sotuvchi
            </Link>
          )}
          {token ? (
            <button
              type="button"
              onClick={clearSession}
              className="btn btn-outline !min-h-9 !px-3 !text-xs"
            >
              Chiqish ({user?.name})
            </button>
          ) : (
            <Link href="/login" className="btn btn-primary !min-h-9 !px-4 !text-xs">
              Kirish
            </Link>
          )}
        </nav>
      </div>
    </header>
  );
}
