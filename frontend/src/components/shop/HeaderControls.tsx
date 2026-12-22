"use client";
import Link from "next/link";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { useEffect, useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import { Bookmark, ChevronDown, Heart, LayoutGrid, Moon, Search, ShoppingBag, Sun, User, X } from "lucide-react";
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
import { formatPrice, LANGS, useT, type Lang } from "@/lib/i18n";
import { getSuggestions, imageUrl, type ShopCategory, type ShopProduct } from "@/lib/shop-data";
import { Flag } from "./Flags";
import { useCategories } from "./use-categories";
import { useFavorites } from "./use-favorites";
import { useSavedSearches } from "./use-history";
import { useCatalogText } from "./use-catalog-text";

const LANG_LABEL: Record<Lang, string> = { uz: "O'zbekcha", ru: "Русский", en: "English" };

export function CatalogMenu() {
  const { t } = useT();
  const tx = useCatalogText();
  const cats = useCategories();
  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button className="h-10 gap-2 rounded-xl px-4 text-[0.95rem] font-semibold">
          <LayoutGrid className="size-[18px]" />
          {t.catalog}
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="start" className="grid max-h-[70dvh] w-[min(92vw,34rem)] grid-cols-2 gap-0.5 overflow-y-auto p-1.5">
        <DropdownMenuItem asChild className="h-12 gap-3 rounded-lg text-[0.92rem]">
          <Link href="/#katalog">
            <span className="grid size-9 place-items-center rounded-lg bg-primary/10 text-brand-text">
              <LayoutGrid className="size-[18px]" />
            </span>
            {t.allCategories}
          </Link>
        </DropdownMenuItem>
        {cats.map((c) => (
          <DropdownMenuItem key={c.id} asChild className="h-12 gap-3 rounded-lg text-[0.92rem]">
            <Link href={`/?category=${c.id}#katalog`}>
              <CategoryThumb src={c.image} />
              <span className="truncate">{tx.cat(c.id, c.name)}</span>
            </Link>
          </DropdownMenuItem>
        ))}
      </DropdownMenuContent>
    </DropdownMenu>
  );
}

/** Toifa rasmi; API'da rasm bo'lmasa, oddiy kvadrat. */
export function CategoryThumb({ src, className = "size-9" }: { src?: string; className?: string }) {
  return (
    <span className={`grid shrink-0 place-items-center overflow-hidden rounded-lg bg-muted ${className}`}>
      {src ? (
        // eslint-disable-next-line @next/next/no-img-element -- tashqi rasm
        <img src={src} alt="" width={72} height={72} loading="lazy" className="size-full object-contain p-0.5" />
      ) : (
        <LayoutGrid className="size-4 text-muted-foreground" />
      )}
    </span>
  );
}

type Suggest = { q: string; categories: ShopCategory[]; products: ShopProduct[] };

/** So'rovga mos qismni qalin qiladi (birinchi uchragan joy). */
function Highlight({ text, q }: { text: string; q: string }) {
  const i = q ? text.toLowerCase().indexOf(q.toLowerCase()) : -1;
  if (i < 0) return <>{text}</>;
  return (
    <>
      {text.slice(0, i)}
      <mark className="bg-transparent font-semibold text-foreground">{text.slice(i, i + q.length)}</mark>
      {text.slice(i + q.length)}
    </>
  );
}

const searchHref = (s: string) => `/?${new URLSearchParams({ search: s })}#katalog`;

export function SearchBar() {
  const { t } = useT();
  const tx = useCatalogText();
  const router = useRouter();
  const params = useSearchParams();
  const urlQ = params.get("search") ?? "";
  const [q, setQ] = useState(urlQ);
  const [prevUrlQ, setPrevUrlQ] = useState(urlQ);
  const [open, setOpen] = useState(false);
  const [active, setActive] = useState(-1);
  const [sugg, setSugg] = useState<Suggest | null>(null);
  const saved = useSavedSearches();
  if (prevUrlQ !== urlQ) {
    // URL o'zgarsa (orqaga tugmasi, kategoriya), maydon ham yangilanadi
    setPrevUrlQ(urlQ);
    setQ(urlQ);
  }

  // yozish to'xtagach tavsiyalar olinadi
  const term = q.trim();
  useEffect(() => {
    if (!term) return;
    let alive = true;
    const tm = setTimeout(() => {
      getSuggestions(term)
        .then((r) => alive && setSugg({ q: term, ...r }))
        .catch(() => {});
    }, 120);
    return () => {
      alive = false;
      clearTimeout(tm);
    };
  }, [term]);

  function go(value: string) {
    setOpen(false);
    // yangi qidiruv toza boshlanadi: eski toifa va filtrlar natijani yashirib qo'ymasin
    const s = value.trim();
    router.push(s ? searchHref(s) : "/#katalog");
  }

  const avail = term && sugg ? sugg : null;
  const shown = open ? avail : null;
  // maydon bo'sh bo'lsa, tavsiya o'rnida saqlangan qidiruvlar turadi
  const savedShown = open && !term && saved.length > 0;
  const items: { key: string; href: string }[] = !term
    ? saved.map((s, i) => ({ key: `s${i}`, href: searchHref(s) }))
    : avail
    ? [
        ...avail.categories.map((c) => ({ key: `c${c.id}`, href: `/?category=${c.id}#katalog` })),
        ...avail.products.map((p) => ({ key: `p${p.id}`, href: `/products/${p.id}` })),
      ]
    : [];
  const idOf = (i: number) => `suggest-${items[i]?.key}`;
  const pick = (href: string) => {
    setOpen(false);
    router.push(href);
  };
  // panel ichidagi bosish inputdan fokusni olmasin
  const keepFocus = (e: React.MouseEvent) => e.preventDefault();
  let idx = 0;

  return (
    <form
      role="search"
      onSubmit={(e) => {
        e.preventDefault();
        if ((shown || savedShown) && active >= 0 && items[active]) pick(items[active].href);
        else go(q);
      }}
      className="group/search relative flex h-11 w-full items-center rounded-xl border border-input bg-card transition-[border-color,box-shadow] focus-within:border-primary focus-within:ring-3 focus-within:ring-ring/20"
    >
      <Search className="pointer-events-none absolute left-3.5 size-[18px] text-muted-foreground" aria-hidden="true" />
      <input
        type="search"
        name="search"
        value={q}
        onChange={(e) => {
          setQ(e.target.value);
          setOpen(true);
          setActive(-1);
        }}
        onFocus={() => setOpen(true)}
        onBlur={() => setOpen(false)}
        onKeyDown={(e) => {
          if (e.key === "Escape") {
            // brauzer search maydonini tozalab yubormasin
            e.preventDefault();
            setOpen(false);
            setActive(-1);
          }
          else if (e.key === "ArrowDown" && items.length) {
            e.preventDefault();
            setOpen(true);
            setActive((a) => (a + 1) % items.length);
          } else if (e.key === "ArrowUp" && items.length) {
            e.preventDefault();
            setActive((a) => (a <= 0 ? items.length - 1 : a - 1));
          }
        }}
        placeholder={t.searchPlaceholder}
        aria-label={t.searchPlaceholder}
        role="combobox"
        aria-expanded={!!shown || savedShown}
        aria-controls="search-suggest"
        aria-autocomplete="list"
        aria-activedescendant={(shown || savedShown) && active >= 0 ? idOf(active) : undefined}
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
          className="grid size-10 shrink-0 place-items-center rounded-lg text-muted-foreground hover:text-foreground"
        >
          <X className="size-4" />
        </button>
      )}
      <Button type="submit" variant="secondary" className="mr-1 hidden h-9 rounded-lg px-4 sm:inline-flex">
        {t.search}
      </Button>

      <AnimatePresence>
        {savedShown && (
          <motion.div
            key="saved"
            id="search-suggest"
            role="listbox"
            aria-label={t.savedSearches}
            onMouseDown={keepFocus}
            initial={{ opacity: 0, y: -6 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, transition: { duration: 0.12 } }}
            transition={{ duration: 0.18, ease: [0.22, 1, 0.36, 1] }}
            className="absolute inset-x-0 top-[calc(100%+0.5rem)] z-50 max-h-[min(70vh,34rem)] overflow-y-auto rounded-2xl bg-popover p-2 text-popover-foreground shadow-2xl ring-1 ring-border"
          >
            <p className="px-3 pt-1.5 pb-1 text-xs font-semibold text-muted-foreground">{t.savedSearches}</p>
            {saved.map((s, i) => (
              <button
                key={s}
                type="button"
                id={idOf(i)}
                role="option"
                aria-selected={active === i}
                onClick={() => pick(searchHref(s))}
                onMouseEnter={() => setActive(i)}
                className={`flex min-h-11 w-full items-center gap-3 rounded-xl px-3 text-left text-sm transition-colors ${active === i ? "bg-accent" : ""}`}
              >
                <Bookmark className="size-4 shrink-0 text-muted-foreground" aria-hidden="true" />
                <span className="truncate">{s}</span>
              </button>
            ))}
          </motion.div>
        )}
        {shown && (
          <motion.div
            key="suggest"
            id="search-suggest"
            role="listbox"
            aria-label={t.searchPlaceholder}
            onMouseDown={keepFocus}
            initial={{ opacity: 0, y: -6, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -4, scale: 0.98, transition: { duration: 0.12 } }}
            transition={{ duration: 0.18, ease: [0.22, 1, 0.36, 1] }}
            className="absolute inset-x-0 top-[calc(100%+0.5rem)] z-50 max-h-[min(70vh,34rem)] origin-top overflow-y-auto rounded-2xl bg-popover p-2 text-popover-foreground shadow-2xl ring-1 ring-border"
          >
            {items.length === 0 && <p className="px-3 py-4 text-sm text-muted-foreground">{t.noSuggestions}</p>}

            {shown.categories.length > 0 && (
              <>
                <p className="px-3 pt-1.5 pb-1 text-xs font-semibold text-muted-foreground">{t.suggestCategories}</p>
                <div className="flex flex-wrap gap-1.5 px-2 pb-2">
                  {shown.categories.map((c) => {
                    const i = idx++;
                    return (
                      <button
                        key={c.id}
                        type="button"
                        id={idOf(i)}
                        role="option"
                        aria-selected={active === i}
                        onClick={() => pick(`/?category=${c.id}#katalog`)}
                        onMouseEnter={() => setActive(i)}
                        className={`flex items-center gap-2 rounded-full py-1 pr-3.5 pl-1 text-sm font-medium ring-1 ring-border transition-colors ${active === i ? "bg-accent ring-primary/40" : "bg-card"}`}
                      >
                        <CategoryThumb src={c.image} className="size-7" />
                        {tx.cat(c.id, c.name)}
                      </button>
                    );
                  })}
                </div>
              </>
            )}

            {shown.products.length > 0 && (
              <>
                <p className="px-3 pt-1.5 pb-1 text-xs font-semibold text-muted-foreground">{t.suggestProducts}</p>
                <ul>
                  {shown.products.map((p) => {
                    const i = idx++;
                    return (
                      <li key={p.id}>
                        <button
                          type="button"
                          id={idOf(i)}
                          role="option"
                          aria-selected={active === i}
                          onClick={() => pick(`/products/${p.id}`)}
                          onMouseEnter={() => setActive(i)}
                          className={`flex w-full items-center gap-3 rounded-xl p-1.5 text-left transition-colors ${active === i ? "bg-accent" : ""}`}
                        >
                          <span className="grid size-11 shrink-0 place-items-center overflow-hidden rounded-lg bg-muted">
                            {/* eslint-disable-next-line @next/next/no-img-element */}
                            <img src={imageUrl(p.image)} alt="" width={44} height={44} loading="lazy" className="size-full object-contain p-0.5" />
                          </span>
                          <span className="min-w-0 flex-1">
                            <span className="block truncate text-sm text-muted-foreground">
                              <Highlight text={tx.title(p.id, p.title)} q={term} />
                            </span>
                            <span className="text-xs text-muted-foreground">{tx.cat(p.category.id, p.category.name)}</span>
                          </span>
                          <span className="price shrink-0 text-sm font-semibold">{formatPrice(p.price, t)}</span>
                        </button>
                      </li>
                    );
                  })}
                </ul>
              </>
            )}

            {items.length > 0 && (
              <button
                type="button"
                onClick={() => go(q)}
                className="mt-1 flex w-full items-center gap-2 rounded-xl px-3 py-2.5 text-sm font-semibold text-primary hover:bg-accent"
              >
                <Search className="size-4" aria-hidden="true" />
                {t.seeAll(term)}
              </button>
            )}
          </motion.div>
        )}
      </AnimatePresence>
    </form>
  );
}

export function LangSwitch() {
  const { lang, setLang, t } = useT();
  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button variant="ghost" className="h-10 gap-2 rounded-xl px-2.5 font-semibold" aria-label={`${t.language}: ${LANG_LABEL[lang]}`}>
          <Flag lang={lang} />
          <span className="hidden xl:inline">{LANG_LABEL[lang]}</span>
          <ChevronDown className="size-3.5 text-muted-foreground" />
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" className="w-48 p-1.5">
        <DropdownMenuRadioGroup value={lang} onValueChange={(v) => setLang(v as Lang)}>
          {LANGS.map((l) => (
            <DropdownMenuRadioItem
              key={l}
              value={l}
              className="h-11 gap-3 rounded-lg pl-2.5 text-[0.95rem] data-[state=checked]:font-semibold [&_[data-slot=dropdown-menu-radio-item-indicator]_svg]:text-brand-text"
            >
              <Flag lang={l} className="size-6" />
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
    if (!document.startViewTransition) return apply();
    const root = document.documentElement;
    root.setAttribute("data-theme-switch", ""); // globals.css: jaluzi o'tishi faqat mavzu almashganda
    const end = () => root.removeAttribute("data-theme-switch");
    document.startViewTransition(apply).finished.then(end, end);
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
  const favs = useFavorites().length;
  const path = usePathname();
  return (
    <div className="hidden shrink-0 items-center gap-1 md:flex">
      <Button asChild variant="ghost" className="h-10 gap-2 rounded-xl px-2.5 lg:px-3">
        <Link href="/login" aria-label={t.login}>
          <User className="size-[19px]" />
          <span className="hidden lg:inline">{t.login}</span>
        </Link>
      </Button>
      <Button asChild variant={path === "/favorites" ? "secondary" : "ghost"} className="relative size-10 rounded-xl p-0">
        <Link href="/favorites" aria-label={t.favorites}>
          <Heart className="size-[19px]" />
          <CountBadge count={favs} className="absolute -top-0.5 -right-0.5" />
        </Link>
      </Button>
      <Button asChild variant={path === "/cart" ? "secondary" : "ghost"} className="relative h-10 gap-2 rounded-xl px-2.5 lg:px-3">
        <Link href="/cart" aria-label={t.cart}>
          <ShoppingBag data-cart-target="" className="size-[19px]" />
          <span className="hidden lg:inline">{t.cart}</span>
          <CountBadge count={count} className="max-lg:absolute max-lg:-top-0.5 max-lg:-right-0.5" />
        </Link>
      </Button>
    </div>
  );
}
