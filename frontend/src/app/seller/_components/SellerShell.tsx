// EGASI: Doniyor — sotuvchi paneli ramkasi: kirishni tekshirish + menyu
"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { Suspense, useEffect, type ReactNode } from "react";
import { logout, useUser } from "@/lib/auth";
import { Spinner, linkButton } from "./ui";

const NAV = [
  { href: "/seller/products", label: "Mahsulotlar" },
  { href: "/seller/orders", label: "Buyurtmalar" },
];

function NavLinks() {
  const pathname = usePathname();
  return (
    <nav className="flex gap-1">
      {NAV.map((item) => {
        const active = pathname.startsWith(item.href);
        return (
          <Link
            key={item.href}
            href={item.href}
            aria-current={active ? "page" : undefined}
            className={`rounded-lg px-3 py-2 text-sm font-medium transition-colors ${
              active ? "bg-emerald-50 text-emerald-700" : "text-zinc-600 hover:bg-zinc-100 hover:text-zinc-900"
            }`}
          >
            {item.label}
          </Link>
        );
      })}
    </nav>
  );
}

function PlainNav() {
  return (
    <nav className="flex gap-1">
      {NAV.map((item) => (
        <Link key={item.href} href={item.href} className="rounded-lg px-3 py-2 text-sm font-medium text-zinc-600">
          {item.label}
        </Link>
      ))}
    </nav>
  );
}

/** Sahifa ichidagi qo'riqchi: faqat sotuvchiga ko'rsatadi, kirmaganni /login ga yuboradi. */
export function SellerOnly({ children }: { children: ReactNode }) {
  const user = useUser();
  const router = useRouter();

  useEffect(() => {
    if (user === null) router.replace("/login");
  }, [user, router]);

  if (!user) return <Spinner />;
  if (user.role !== "seller") {
    return (
      <div className="flex flex-col items-center gap-4 py-16 text-center">
        <p className="text-lg font-semibold text-zinc-900">Bu bo&apos;lim faqat sotuvchilar uchun</p>
        <p className="text-sm text-zinc-500">Siz xaridor sifatida kirgansiz.</p>
        <Link href="/" className={linkButton("secondary")}>
          Bosh sahifaga qaytish
        </Link>
      </div>
    );
  }
  return children;
}

function UserMenu() {
  const user = useUser();
  const router = useRouter();
  if (!user) return null;
  return (
    <div className="ml-auto flex items-center gap-3 text-sm">
      <span className="hidden text-zinc-600 sm:inline">{user.name}</span>
      <button
        onClick={() => {
          logout();
          router.replace("/login");
        }}
        className="rounded-lg px-3 py-2 font-medium text-zinc-600 hover:bg-zinc-100 hover:text-zinc-900"
      >
        Chiqish
      </button>
    </div>
  );
}

export function SellerShell({ children }: { children: ReactNode }) {
  return (
    <div className="flex flex-1 flex-col bg-zinc-50">
      <header className="sticky top-0 z-10 border-b border-zinc-200 bg-white">
        <div className="mx-auto flex max-w-6xl flex-wrap items-center gap-x-6 gap-y-2 px-4 py-3">
          <Link href="/" className="text-lg font-bold tracking-tight text-zinc-900">
            e<span className="text-emerald-600">bazar</span>
            <span className="ml-2 rounded-md bg-zinc-100 px-1.5 py-0.5 align-middle text-xs font-medium text-zinc-600">
              sotuvchi
            </span>
          </Link>
          <Suspense fallback={<PlainNav />}>
            <NavLinks />
          </Suspense>
          <UserMenu />
        </div>
      </header>
      <main className="mx-auto w-full max-w-6xl flex-1 px-4 py-8">{children}</main>
    </div>
  );
}
