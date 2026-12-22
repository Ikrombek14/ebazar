"use client";
import Link from "next/link";
import { useT } from "@/lib/i18n";
import { Logo } from "./Logo";

export function Footer() {
  const { t } = useT();
  return (
    <footer className="mt-16 border-t">
      <div className="mx-auto flex max-w-[1320px] flex-col gap-6 px-4 py-10 md:flex-row md:items-start md:justify-between">
        <div className="max-w-sm space-y-3">
          <Logo />
          <p className="text-sm text-muted-foreground">{t.footerNote}</p>
        </div>
        <nav className="-my-2 flex flex-wrap gap-x-6 text-sm [&>a]:inline-flex [&>a]:min-h-10 [&>a]:items-center">
          <Link href="/#katalog" className="hover:text-brand-text">{t.catalog}</Link>
          <Link href="/orders" className="hover:text-brand-text">{t.myOrders}</Link>
          <Link href="/register" className="hover:text-brand-text">{t.becomeSeller}</Link>
        </nav>
        <p className="text-sm text-muted-foreground">© 2026 Ebazar</p>
      </div>
    </footer>
  );
}
