"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Drawer } from "vaul";
import { House, LayoutGrid, Package, ShoppingBag, User } from "lucide-react";
import { useCart } from "@/lib/cart";
import { useT } from "@/lib/i18n";
import { CountBadge } from "./HeaderControls";
import { useCategories } from "./use-categories";

const item =
  "relative flex flex-1 flex-col items-center justify-center gap-1 text-[11px] font-medium text-muted-foreground outline-none focus-visible:text-foreground data-[active=true]:text-brand-text";

/** Telefonda pastki menyu: bosh barmoq yetadigan joyda 5 ta asosiy yo'l. */
export function MobileTabBar() {
  const { t } = useT();
  const { count } = useCart();
  const path = usePathname();
  const cats = useCategories();

  return (
    <nav
      aria-label="Asosiy menyu"
      className="fixed inset-x-0 bottom-0 z-40 flex h-16 border-t bg-background/90 pb-[env(safe-area-inset-bottom)] backdrop-blur-md md:hidden"
    >
      <Link href="/" className={item} data-active={path === "/"}>
        <House className="size-[22px]" />
        {t.home}
      </Link>

      <Drawer.Root>
        <Drawer.Trigger className={item}>
          <LayoutGrid className="size-[22px]" />
          {t.catalog}
        </Drawer.Trigger>
        <Drawer.Portal>
          <Drawer.Overlay className="fixed inset-0 z-50 bg-black/40" />
          <Drawer.Content className="fixed inset-x-0 bottom-0 z-50 flex max-h-[85dvh] flex-col rounded-t-2xl bg-popover pb-[env(safe-area-inset-bottom)] text-popover-foreground outline-none">
            <Drawer.Handle className="mt-3 mb-1" />
            <Drawer.Title className="px-5 pt-2 pb-3 font-heading text-lg font-semibold">{t.catalog}</Drawer.Title>
            <ul className="overflow-y-auto px-3 pb-4">
              {[{ id: 0, name: t.allCategories }, ...cats].map((c) => (
                <li key={c.id}>
                  <Drawer.Close asChild>
                    <Link
                      href={c.id ? `/?category=${c.id}#katalog` : "/#katalog"}
                      className="flex h-12 items-center rounded-xl px-3 text-base active:bg-muted"
                    >
                      {c.name}
                    </Link>
                  </Drawer.Close>
                </li>
              ))}
            </ul>
          </Drawer.Content>
        </Drawer.Portal>
      </Drawer.Root>

      <Link href="/cart" className={item} data-active={path === "/cart"}>
        <span className="relative">
          <ShoppingBag className="size-[22px]" />
          <CountBadge count={count} className="absolute -top-1.5 -right-2.5" />
        </span>
        {t.cart}
      </Link>
      <Link href="/orders" className={item}>
        <Package className="size-[22px]" />
        {t.orders}
      </Link>
      <Link href="/login" className={item}>
        <User className="size-[22px]" />
        {t.profile}
      </Link>
    </nav>
  );
}
