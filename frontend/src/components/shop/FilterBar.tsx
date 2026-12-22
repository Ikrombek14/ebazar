"use client";
import { useMemo, useState } from "react";
import { ArrowUpDown, Check, SlidersHorizontal, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuRadioGroup,
  DropdownMenuRadioItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Sheet, SheetClose, SheetContent, SheetDescription, SheetTitle, SheetTrigger } from "@/components/ui/sheet";
import { useT } from "@/lib/i18n";
import type { ShopProduct } from "@/lib/shop-data";
import { countActive, NO_FILTERS, SORTS, type Filters, type Sort } from "./filters";
import { Stars } from "./Stars";

const group = (n: number) => String(n).replace(/\B(?=(\d{3})+(?!\d))/g, " ");
const chip =
  "inline-flex h-10 shrink-0 items-center gap-1.5 rounded-full px-4 text-sm font-medium whitespace-nowrap ring-1 outline-none transition-[background-color,color,scale] focus-visible:ring-3 focus-visible:ring-ring/50 active:scale-[0.97]";
const chipOff = "bg-card ring-border hover:ring-foreground/30";
const chipOn = "bg-foreground text-background ring-foreground";

interface Props {
  /** filtrsiz ro'yxat: brendlar va narx chegarasi shundan olinadi */
  products: ShopProduct[];
  resultCount: number;
  filters: Filters;
  onChange: (change: (now: Filters) => Filters) => void;
}

/** Tez-tez ishlatiladigan filtrlar bir bosishda, qolgani yon panelda. Natija darhol yangilanadi. */
export function FilterBar({ products, resultCount, filters, onChange }: Props) {
  const { t } = useT();
  const active = countActive(filters);
  const patch = (p: Partial<Filters>) => onChange((now) => ({ ...now, ...p }));
  // API reyting va chegirma bermasa, bo'sh filtr ko'rsatilmaydi
  const hasRating = products.some((p) => p.rating);
  const hasSale = products.some((p) => p.discount);
  const sorts = SORTS.filter((s) => (s !== "rating" || hasRating) && (s !== "discount" || hasSale));

  const quick = [
    hasSale && { key: "sale", on: filters.sale, label: t.onSale, toggle: () => patch({ sale: !filters.sale }) },
    hasRating && { key: "rating", on: filters.rating === 4, label: `★ ${t.ratingFrom(4)}`, toggle: () => patch({ rating: filters.rating === 4 ? null : 4 }) },
    { key: "stock", on: filters.stock, label: t.onlyInStock, toggle: () => patch({ stock: !filters.stock }) },
  ].filter((x) => x !== false);

  return (
    <div className="-mx-4 flex items-center gap-2 overflow-x-auto px-4 py-1 [scrollbar-width:none] md:mx-0 md:px-1">
      <Sheet>
        <SheetTrigger className={`${chip} ${active ? chipOn : chipOff}`}>
          <SlidersHorizontal className="size-4" aria-hidden="true" />
          {t.filters}
          {active > 0 && <span className="price">({active})</span>}
        </SheetTrigger>
        <SheetContent showCloseButton={false} className="gap-0 data-[side=right]:w-full">
          <div className="flex items-center justify-between border-b py-2 pr-2 pl-5">
            <SheetTitle className="text-lg font-semibold">{t.filters}</SheetTitle>
            <SheetDescription className="sr-only">{t.productsCount(resultCount)}</SheetDescription>
            <SheetClose className="grid size-11 place-items-center rounded-xl outline-none hover:bg-muted focus-visible:ring-3 focus-visible:ring-ring/50" aria-label={t.close}>
              <X className="size-5" />
            </SheetClose>
          </div>

          <div className="flex-1 space-y-7 overflow-y-auto px-5 py-5">
            <PriceRange key={`${filters.min}-${filters.max}`} products={products} filters={filters} patch={patch} />

            {hasRating && (
              <fieldset>
                <legend className="mb-1 text-base font-semibold">{t.rating}</legend>
                {[4, 3, null].map((r) => (
                  <label key={r ?? 0} className="flex min-h-11 cursor-pointer items-center gap-3">
                    <input type="radio" name="rating" checked={filters.rating === r} onChange={() => patch({ rating: r })} className="size-[18px] accent-primary dark:[color-scheme:dark]" />
                    {r && <Stars value={r} />}
                    {r ? t.ratingFrom(r) : t.anyRating}
                  </label>
                ))}
              </fieldset>
            )}

            <div>
              {hasSale && <CheckRow label={t.onSale} checked={filters.sale} onChange={() => patch({ sale: !filters.sale })} />}
              <CheckRow label={t.onlyInStock} checked={filters.stock} onChange={() => patch({ stock: !filters.stock })} />
            </div>

            <Brands products={products} filters={filters} onChange={onChange} />
          </div>

          <div className="flex gap-2 border-t p-4 pb-[max(1rem,env(safe-area-inset-bottom))]">
            {active > 0 && (
              <Button variant="outline" className="h-12 rounded-xl px-4" onClick={() => onChange((now) => ({ ...NO_FILTERS, sort: now.sort }))}>
                {t.clearFilters}
              </Button>
            )}
            <SheetClose asChild>
              <Button className="h-12 min-w-0 flex-1 rounded-xl font-semibold">{t.showN(resultCount)}</Button>
            </SheetClose>
          </div>
        </SheetContent>
      </Sheet>

      {/* telefonda filtr yonida, kompyuterda o'ng chetda */}
      <DropdownMenu>
        <DropdownMenuTrigger className={`${chip} ${chipOff} md:order-last md:ml-auto`} aria-label={`${t.sortBy}: ${t.sorts[filters.sort]}`}>
          <ArrowUpDown className="size-4" aria-hidden="true" />
          {t.sorts[filters.sort]}
        </DropdownMenuTrigger>
        <DropdownMenuContent align="end" className="w-60 p-1.5">
          <DropdownMenuRadioGroup value={filters.sort} onValueChange={(v) => patch({ sort: v as Sort })}>
            {sorts.map((s) => (
              <DropdownMenuRadioItem key={s} value={s} className="h-11 rounded-lg pl-2.5 text-[0.95rem]">
                {t.sorts[s]}
              </DropdownMenuRadioItem>
            ))}
          </DropdownMenuRadioGroup>
        </DropdownMenuContent>
      </DropdownMenu>

      {quick.map((q) => (
        <button key={q.key} type="button" aria-pressed={q.on} onClick={q.toggle} className={`${chip} ${q.on ? chipOn : chipOff}`}>
          {q.on && <Check className="size-4" aria-hidden="true" />}
          {q.label}
        </button>
      ))}
    </div>
  );
}

type Part = { products: ShopProduct[]; filters: Filters; patch: (p: Partial<Filters>) => void };

/** Yozish tugagach (Enter yoki maydondan chiqish) qo'llanadi: har raqamda ro'yxat sakramaydi. */
function PriceRange({ products, filters, patch }: Part) {
  const { t } = useT();
  const [draft, setDraft] = useState({ min: filters.min ? group(filters.min) : "", max: filters.max ? group(filters.max) : "" });
  const prices = products.map((p) => p.price);
  const limit = { min: prices.length ? Math.min(...prices) : 0, max: prices.length ? Math.max(...prices) : 0 };

  function commit() {
    const n = (s: string) => Number(s.replace(/\D/g, "")) || null;
    let min = n(draft.min);
    let max = n(draft.max);
    if (min && max && min > max) [min, max] = [max, min];
    if (min !== filters.min || max !== filters.max) patch({ min, max });
  }

  return (
    <fieldset>
      <legend className="mb-3 text-base font-semibold">
        {t.price}, {t.currency}
      </legend>
      <div className="grid grid-cols-2 gap-3">
        {(["min", "max"] as const).map((k) => (
          <label key={k} className="text-sm text-muted-foreground">
            {k === "min" ? t.priceFrom : t.priceTo}
            <input
              inputMode="numeric"
              autoComplete="off"
              name={`price-${k}`}
              value={draft[k]}
              placeholder={group(limit[k])}
              onChange={(e) => {
                const d = e.target.value.replace(/\D/g, "").slice(0, 12);
                setDraft((v) => ({ ...v, [k]: d ? group(Number(d)) : "" }));
              }}
              onBlur={commit}
              onKeyDown={(e) => e.key === "Enter" && commit()}
              className="price mt-1 h-11 w-full rounded-xl border border-input bg-background px-3 text-base text-foreground outline-none placeholder:text-muted-foreground focus:border-primary focus:ring-3 focus:ring-ring/20"
            />
          </label>
        ))}
      </div>
    </fieldset>
  );
}

function Brands({ products, filters, onChange }: Pick<Props, "products" | "filters" | "onChange">) {
  const { t } = useT();
  const [q, setQ] = useState("");
  const brands = useMemo(() => {
    const m = new Map<number, { id: number; name: string; n: number }>();
    for (const { seller } of products) {
      const b = m.get(seller.id) ?? { ...seller, n: 0 };
      b.n++;
      m.set(seller.id, b);
    }
    return [...m.values()].sort((a, b) => b.n - a.n || a.name.localeCompare(b.name));
  }, [products]);
  const shown = brands.filter((b) => b.name.toLowerCase().includes(q.trim().toLowerCase()));

  return (
    <fieldset>
      <legend className="mb-2 text-base font-semibold">{t.brand}</legend>
      {brands.length > 8 && (
        <input
          type="search"
          value={q}
          onChange={(e) => setQ(e.target.value)}
          placeholder={t.findBrand}
          aria-label={t.findBrand}
          className="mb-1 h-11 w-full rounded-xl border border-input bg-background px-3 text-base outline-none placeholder:text-muted-foreground focus:border-primary focus:ring-3 focus:ring-ring/20"
        />
      )}
      {shown.map((b) => {
        const on = filters.sellers.includes(b.id);
        return (
          <CheckRow
            key={b.id}
            label={b.name}
            count={b.n}
            checked={on}
            onChange={() =>
              onChange((now) => ({
                ...now,
                sellers: now.sellers.includes(b.id) ? now.sellers.filter((x) => x !== b.id) : [...now.sellers, b.id],
              }))
            }
          />
        );
      })}
      {shown.length === 0 && <p className="py-3 text-sm text-muted-foreground">{t.nothingFound}</p>}
    </fieldset>
  );
}

function CheckRow({ label, count, checked, onChange }: { label: string; count?: number; checked: boolean; onChange: () => void }) {
  return (
    <label className="flex min-h-11 cursor-pointer items-center gap-3">
      <input type="checkbox" checked={checked} onChange={onChange} className="size-[18px] accent-primary dark:[color-scheme:dark]" />
      <span className="min-w-0 flex-1 truncate">{label}</span>
      {count !== undefined && <span className="price text-sm text-muted-foreground">{count}</span>}
    </label>
  );
}
