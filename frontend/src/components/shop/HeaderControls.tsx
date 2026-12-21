"use client";
import Link from "next/link";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { useState } from "react";
import { motion } from "motion/react";
import { ChevronDown, LayoutGrid, Moon, Search, ShoppingBag, Sun, User, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuRadioGroup,
  DropdownMenuRadioItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { useCart } from "@/lib/cart";
import { LANGS, useT, type Lang } from "@/lib/i18n";
import { useCategories } from "./use-categories";

const LANG_LABEL: Record<Lang, string> = { uz: "O'zbekcha", ru: "Русский", en: "English" };

export function CatalogMenu() {
  const { t } = useT();
  const cats = useCategories();
  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button className="h-10 gap-2 rounded-xl px-4 text-[0.95rem] font-semibold">
          <LayoutGrid className="size-[18px]" />
          {t.catalog}
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="start" className="w-64 p-1.5">
        <DropdownMenuItem asChild className="h-10 rounded-lg text-[0.95rem]">
          <Link href="/#katalog">{t.allCategories}</Link>
        </DropdownMenuItem>
        {cats.map((c) => (
          <DropdownMenuItem key={c.id} asChild className="h-10 rounded-lg text-[0.95rem]">
            <Link href={`/?category=${c.id}#katalog`}>{c.name}</Link>
          </DropdownMenuItem>
        ))}
      </DropdownMenuContent>
    </DropdownMenu>
  );
}

export function SearchBar() {
  const { t } = useT();
  const router = useRouter();
  const params = useSearchParams();
  const urlQ = params.get("search") ?? "";
  const [q, setQ] = useState(urlQ);
  const [prevUrlQ, setPrevUrlQ] = useState(urlQ);
  if (prevUrlQ !== urlQ) {
    // URL o'zgarsa (orqaga tugmasi, kategoriya), maydon ham yangilanadi
    setPrevUrlQ(urlQ);
    setQ(urlQ);
  }

  function go(value: string) {
    const next = new URLSearchParams(params.toString());
    if (value.trim()) next.set("search", value.trim());
    else next.delete("search");
    const s = next.toString();
    router.push(`/${s ? `?${s}` : ""}#katalog`);
  }

  return (
    <form
      role="search"
      onSubmit={(e) => {
        e.preventDefault();
        go(q);
      }}
      className="group/search relative flex h-11 w-full items-center rounded-xl border border-input bg-card transition-[border-color,box-shadow] focus-within:border-primary focus-within:ring-3 focus-within:ring-ring/20"
    >
      <Search className="pointer-events-none absolute left-3.5 size-[18px] text-muted-foreground" aria-hidden="true" />
      <input
        type="search"
        name="search"
        value={q}
        onChange={(e) => setQ(e.target.value)}
        placeholder={t.searchPlaceholder}
        aria-label={t.searchPlaceholder}
        autoComplete="off"
        className="h-full min-w-0 flex-1 bg-transparent pr-2 pl-10 text-[0.95rem] outline-none placeholder:text-muted-foreground [&::-webkit-search-cancel-button]:hidden"
      />
      {q && (
        <button
          type="button"
          onClick={() => {
            setQ("");
            if (urlQ) go("");
          }}
          aria-label={t.resetFilters}
          className="grid size-9 place-items-center rounded-lg text-muted-foreground hover:text-foreground"
        >
          <X className="size-4" />
        </button>
      )}
      <Button type="submit" variant="secondary" className="mr-1 hidden h-9 rounded-lg px-4 sm:inline-flex">
        {t.search}
      </Button>
    </form>
  );
}

export function LangSwitch() {
  const { lang, setLang, t } = useT();
  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button variant="ghost" className="h-10 gap-1 rounded-xl px-2.5 font-semibold uppercase" aria-label={t.language}>
          {lang}
          <ChevronDown className="size-3.5 text-muted-foreground" />
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" className="w-44 p-1.5">
        <DropdownMenuRadioGroup value={lang} onValueChange={(v) => setLang(v as Lang)}>
          {LANGS.map((l) => (
            <DropdownMenuRadioItem key={l} value={l} className="h-10 rounded-lg">
              {LANG_LABEL[l]}
            </DropdownMenuRadioItem>
          ))}
        </DropdownMenuRadioGroup>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}

export function ThemeToggle() {
  const { t } = useT();
  function toggle() {
    const apply = () => {
      const dark = document.documentElement.classList.toggle("dark");
      try {
        localStorage.setItem("theme", dark ? "dark" : "light");
      } catch {}
    };
    if (document.startViewTransition) document.startViewTransition(apply);
    else apply();
  }
  return (
    <Button variant="ghost" size="icon" onClick={toggle} className="size-10 rounded-xl" aria-label={`${t.themeLight} / ${t.themeDark}`}>
      <Moon className="size-[19px] dark:hidden" />
      <Sun className="hidden size-[19px] dark:block" />
    </Button>
  );
}

export function CountBadge({ count, className = "" }: { count: number; className?: string }) {
  if (!count) return null;
  return (
    <motion.span
      key={count}
      initial={{ scale: 1.45 }}
      animate={{ scale: 1 }}
      transition={{ type: "spring", stiffness: 600, damping: 18 }}
      className={`price grid h-[18px] min-w-[18px] place-items-center rounded-full bg-primary px-1 text-[11px] leading-none font-bold text-primary-foreground ${className}`}
    >
      {count > 99 ? "99+" : count}
    </motion.span>
  );
}

export function AccountAndCart() {
  const { t } = useT();
  const { count } = useCart();
  const path = usePathname();
  return (
    <div className="hidden shrink-0 items-center gap-1 md:flex">
      <Button asChild variant="ghost" className="h-10 gap-2 rounded-xl px-2.5 lg:px-3">
        <Link href="/login" aria-label={t.login}>
          <User className="size-[19px]" />
          <span className="hidden lg:inline">{t.login}</span>
        </Link>
      </Button>
      <Button asChild variant={path === "/cart" ? "secondary" : "ghost"} className="relative h-10 gap-2 rounded-xl px-2.5 lg:px-3">
        <Link href="/cart" aria-label={t.cart}>
          <ShoppingBag className="size-[19px]" />
          <span className="hidden lg:inline">{t.cart}</span>
          <CountBadge count={count} className="max-lg:absolute max-lg:-top-0.5 max-lg:-right-0.5" />
        </Link>
      </Button>
    </div>
  );
}
