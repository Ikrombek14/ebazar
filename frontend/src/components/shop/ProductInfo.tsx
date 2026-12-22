"use client";
import Link from "next/link";
import { RotateCcw, ShieldCheck, Star, Store, Truck } from "lucide-react";
import { useT } from "@/lib/i18n";
import { USE_MOCK, type ShopProduct } from "@/lib/shop-data";
import { reviewText } from "./review-text";
import { Stars } from "./Stars";

/** Jo'natish, qaytarish, kafolat. API bermagan qator chiqmaydi; "qaytarib bo'lmaydi" ham ochiq yoziladi. */
export function DeliveryInfo({ product: p }: { product: ShopProduct }) {
  const { t } = useT();
  const rows = [
    p.shipDays?.length === 2 && { Icon: Truck, label: t.dispatch, value: t.dispatchIn(p.shipDays[0], p.shipDays[1]) },
    p.returnDays !== undefined && { Icon: RotateCcw, label: t.returns, value: t.returnsIn(p.returnDays) },
    p.warrantyDays !== undefined && { Icon: ShieldCheck, label: t.warranty, value: t.warrantyFor(p.warrantyDays) },
  ].filter((r) => r !== false);
  if (!rows.length) return null;
  return (
    <dl className="mt-6 divide-y rounded-2xl border bg-card px-4">
      {rows.map(({ Icon, label, value }) => (
        <div key={label} className="flex items-center gap-3 py-3">
          <Icon className="size-5 shrink-0 text-muted-foreground" aria-hidden="true" />
          <dt className="w-24 shrink-0 text-sm text-muted-foreground">{label}</dt>
          <dd className="text-sm font-medium">{value}</dd>
        </div>
      ))}
    </dl>
  );
}

/** "Yuqori baholangan" belgisi hisoblanadi: kamida 3 ta mahsulot va o'rtacha reyting 4 dan past emas. */
export function SellerCard({ product, all }: { product: ShopProduct; all: ShopProduct[] | null }) {
  const { t } = useT();
  const own = all?.filter((p) => p.seller.id === product.seller.id) ?? [];
  const rated = own.flatMap((p) => p.rating ?? []);
  const avg = rated.length ? rated.reduce((a, b) => a + b, 0) / rated.length : 0;
  return (
    <div className="mt-3 rounded-2xl border bg-card p-4">
      <div className="flex items-center gap-3">
        <span className="grid size-10 shrink-0 place-items-center rounded-xl bg-muted">
          <Store className="size-5" aria-hidden="true" />
        </span>
        <div className="min-w-0 flex-1">
          <p className="text-xs text-muted-foreground">{t.seller}</p>
          <p className="truncate font-medium">{product.seller.name}</p>
        </div>
        {rated.length >= 3 && avg >= 4 && (
          <span className="rounded-md bg-mustard px-2 py-1 text-xs font-semibold text-mustard-foreground">{t.topSeller}</span>
        )}
      </div>
      <div className="mt-2 flex min-h-10 flex-wrap items-center gap-x-4 text-sm">
        {own.length > 0 && <span className="price text-muted-foreground">{t.productsCount(own.length)}</span>}
        {avg > 0 && (
          <span className="inline-flex items-center gap-1">
            <Star className="size-4 fill-mustard text-mustard" aria-hidden="true" />
            <span className="sr-only">{t.rating}</span>
            <span className="price font-medium">{avg.toFixed(1)}</span>
          </span>
        )}
        <Link href={`/?seller=${product.seller.id}#katalog`} className="inline-flex min-h-10 items-center font-medium text-brand-text hover:underline">
          {t.sellerProducts}
        </Link>
      </div>
    </div>
  );
}

export function Reviews({ product }: { product: ShopProduct }) {
  const { t, lang } = useT();
  const list = product.reviews ?? [];
  if (!list.length) return null;
  const avg = list.reduce((a, r) => a + r.rating, 0) / list.length;
  return (
    <section id="reviews" className="scroll-mt-32">
      <h2 className="font-heading text-lg font-semibold tracking-[-0.02em] md:text-xl">{t.reviews}</h2>
      {USE_MOCK && <p className="mt-1 text-sm text-muted-foreground">{t.sampleReviews}</p>}
      <div className="mt-4 grid items-start gap-6 md:grid-cols-[15rem_minmax(0,1fr)] md:gap-10">
        <div>
          <p className="flex items-center gap-3">
            <span className="price font-heading text-4xl font-extrabold">{avg.toFixed(1)}</span>
            <span>
              <Stars value={avg} />
              <span className="price block text-sm text-muted-foreground">{t.reviewsCount(list.length)}</span>
            </span>
          </p>
          <ul className="mt-4 space-y-1.5">
            {[5, 4, 3, 2, 1].map((n) => {
              const c = list.filter((r) => r.rating === n).length;
              return (
                <li key={n} className="flex items-center gap-2 text-sm">
                  <span className="sr-only">{t.starsN(n)}:</span>
                  <span className="price w-3 text-muted-foreground" aria-hidden="true">{n}</span>
                  <span className="h-2 flex-1 overflow-hidden rounded-full bg-muted" aria-hidden="true">
                    <span className="block h-full rounded-full bg-mustard" style={{ width: `${(c / list.length) * 100}%` }} />
                  </span>
                  <span className="price w-4 text-right text-muted-foreground">{c}</span>
                </li>
              );
            })}
          </ul>
        </div>
        <ul className="divide-y rounded-2xl border bg-card px-4 md:px-5">
          {list.map((r, i) => (
            <li key={i} className="py-4">
              <div className="flex flex-wrap items-center justify-between gap-x-4 gap-y-1">
                <p className="font-medium">{r.name}</p>
                <time dateTime={r.date} className="price text-sm text-muted-foreground">
                  {r.date.split("-").reverse().join(".")}
                </time>
              </div>
              <p className="mt-1">
                <Stars value={r.rating} className="size-3.5" />
                <span className="sr-only">{t.starsN(r.rating)}</span>
              </p>
              <p className="mt-1.5 text-pretty">{reviewText(r.text, lang)}</p>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
