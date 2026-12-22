// EGASI: Ibrohim — ROADMAP.md, 8-vazifa
"use client";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useState, useSyncExternalStore } from "react";
import { Banknote, CreditCard } from "lucide-react";
import { toast } from "sonner";
import { OVERLAY_MIN_MS, OrderOverlay } from "@/components/shop/OrderOverlay";
import { Button } from "@/components/ui/button";
import { ApiError } from "@/lib/api";
import { clearCart, useCart } from "@/lib/cart";
import { formatPrice, useT } from "@/lib/i18n";
import { createOrder, USE_MOCK } from "@/lib/shop-data";
import { useCatalogText } from "@/components/shop/use-catalog-text";

const PHONE_RE = /^\+998\d{9}$/;

// Yozilgan ma'lumot shu oynada saqlanadi: kirish sahifasiga o'tib qaytganda qayta yozish shart emas.
const DRAFT_KEY = "checkout-draft";
type Form = { customerName: string; phone: string; address: string };
const EMPTY: Form = { customerName: "", phone: "+998", address: "" };
let draftCache: { raw: string | null; form: Form } = { raw: null, form: EMPTY };
function readDraft(): Form {
  let raw: string | null = null;
  try {
    raw = sessionStorage.getItem(DRAFT_KEY);
  } catch {}
  if (raw === draftCache.raw) return draftCache.form;
  let form = EMPTY;
  try {
    const d = JSON.parse(raw ?? "{}") as Partial<Record<keyof Form, unknown>>;
    const str = (k: keyof Form) => (typeof d[k] === "string" ? d[k] : EMPTY[k]);
    form = { customerName: str("customerName"), phone: str("phone"), address: str("address") };
  } catch {}
  draftCache = { raw, form };
  return form;
}
const noop = () => () => {};

export default function Page() {
  const { t } = useT();
  const tx = useCatalogText();
  const router = useRouter();
  const { items, count, total } = useCart();
  const draft = useSyncExternalStore(noop, readDraft, () => EMPTY);
  const [edited, setEdited] = useState<Form | null>(null);
  const form = edited ?? draft;
  const [errors, setErrors] = useState<Partial<Record<keyof typeof form, string>>>({});
  const [sending, setSending] = useState(false);
  const [done, setDone] = useState(false);
  // sumkaga uchadigan rasmlar: savat tozalanishidan oldin olib qo'yiladi
  const [flying, setFlying] = useState<string[] | null>(null);

  // Bo'sh savat bilan bu sahifaga kelinsa, savatga qaytaramiz.
  useEffect(() => {
    // (gidratatsiyada items bir lahza bo'sh bo'ladi, shuning uchun localStorage'ni ham tekshiramiz)
    if (!done && items.length === 0 && !localStorage.getItem("cart")?.includes("productId")) router.replace("/cart");
  }, [items.length, done, router]);

  const set = (k: keyof typeof form) => (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    const next = { ...form, [k]: e.target.value };
    setEdited(next);
    try {
      sessionStorage.setItem(DRAFT_KEY, JSON.stringify(next));
    } catch {}
    setErrors((er) => ({ ...er, [k]: undefined }));
  };

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    const phone = form.phone.replace(/[\s()-]/g, "");
    const next: typeof errors = {};
    if (!form.customerName.trim()) next.customerName = t.required;
    if (!PHONE_RE.test(phone)) next.phone = t.phoneInvalid;
    if (!form.address.trim()) next.address = t.required;
    setErrors(next);
    if (Object.keys(next).length) return;

    setSending(true);
    setFlying(items.map((i) => i.image));
    try {
      // javob tez kelsa ham Ebazar animatsiyasi oxirigacha ko'rinadi
      const [order] = await Promise.all([
        createOrder({
          customerName: form.customerName.trim(),
          phone,
          address: form.address.trim(),
          items: items.map((i) => ({ productId: i.productId, quantity: i.quantity })),
        }),
        new Promise((r) => setTimeout(r, OVERLAY_MIN_MS)),
      ]);
      setDone(true);
      clearCart();
      setEdited(null);
      try {
        sessionStorage.removeItem(DRAFT_KEY);
        sessionStorage.setItem("celebrate", String(order.id));
      } catch {}
      router.replace(`/checkout/success?id=${order.id}`);
    } catch (err) {
      if (err instanceof ApiError && err.status === 401) {
        toast.error(t.needLogin);
        router.push("/login?next=/checkout");
      } else {
        toast.error(err instanceof ApiError && err.status !== 500 ? err.message : t.orderError);
      }
      setSending(false);
      setFlying(null);
    }
  }

  return (
    <div className="mx-auto max-w-5xl">
      <OrderOverlay open={flying !== null} images={flying ?? []} />
      <h1 className="font-heading text-2xl font-semibold tracking-[-0.02em] md:text-3xl">{t.checkoutTitle}</h1>
      {/* haqiqiy API buyurtma uchun xaridor tokenini talab qiladi, shuning uchun va'da faqat namunada */}
      {USE_MOCK && <p className="mt-1.5 text-muted-foreground">{t.noSignup}</p>}

      <form onSubmit={submit} noValidate className="mt-6 grid items-start gap-6 lg:grid-cols-[minmax(0,1fr)_360px]">
        <div className="space-y-5 rounded-2xl border bg-card p-5 md:p-6">
          <Field id="customerName" label={t.name} error={errors.customerName}>
            <input id="customerName" value={form.customerName} onChange={set("customerName")} autoComplete="name" className={inputCls} aria-invalid={!!errors.customerName} />
          </Field>
          <Field id="phone" label={t.phone} error={errors.phone}>
            <input id="phone" type="tel" inputMode="tel" value={form.phone} onChange={set("phone")} autoComplete="tel" className={`price ${inputCls}`} aria-invalid={!!errors.phone} />
          </Field>
          <Field id="address" label={t.address} error={errors.address}>
            <textarea
              id="address"
              rows={3}
              value={form.address}
              onChange={set("address")}
              placeholder={t.addressPlaceholder}
              autoComplete="street-address"
              className={`${inputCls} h-auto resize-none py-3`}
              aria-invalid={!!errors.address}
            />
          </Field>
          <Payment />
        </div>

        <aside className="rounded-2xl border bg-card p-5 lg:sticky lg:top-24">
          <ul className="max-h-60 space-y-2 overflow-y-auto text-sm">
            {items.map((i) => (
              <li key={i.productId} className="flex justify-between gap-3">
                <span className="line-clamp-1 text-muted-foreground">
                  {tx.title(i.productId, i.title)} <span className="price">× {i.quantity}</span>
                </span>
                <span className="price shrink-0">{formatPrice(i.price * i.quantity, t)}</span>
              </li>
            ))}
          </ul>
          <div className="mt-4 flex items-baseline justify-between gap-3 border-t pt-4">
            <span className="font-semibold">
              {t.total}
              <span className="price block text-sm font-normal text-muted-foreground">{t.itemsCount(count)}</span>
            </span>
            <span className="price font-heading text-xl font-extrabold tracking-[-0.03em] sm:text-2xl">{formatPrice(total, t)}</span>
          </div>
          <Button type="submit" disabled={sending || items.length === 0} className="mt-5 h-12 w-full rounded-xl text-base font-semibold">
            {sending ? t.placing : t.placeOrder}
          </Button>
          <Link href="/cart" className="mt-3 block text-center text-sm text-muted-foreground hover:text-foreground">
            {t.back}
          </Link>
        </aside>
      </form>
    </div>
  );
}

/**
 * Hozir faqat naqd to'lov ishlaydi. API.md da to'lov maydoni yo'q, shuning uchun tanlov serverga yuborilmaydi;
 * Click va Payme backend tayyor bo'lgach yoqiladi.
 */
function Payment() {
  const { t } = useT();
  return (
    <fieldset>
      <legend className="mb-1.5 text-sm font-medium">{t.payment}</legend>
      <div className="space-y-2">
        <label className="flex min-h-14 cursor-pointer items-center gap-3 rounded-xl border border-primary px-4 py-2.5 ring-1 ring-primary">
          <input type="radio" name="payment" value="cash" defaultChecked className="size-[18px] accent-primary dark:[color-scheme:dark]" />
          <Banknote className="size-5 shrink-0 text-muted-foreground" aria-hidden="true" />
          <span>
            <span className="block font-medium">{t.payCash}</span>
            <span className="block text-sm text-muted-foreground">{t.payCashHint}</span>
          </span>
        </label>
        {["Click", "Payme"].map((name) => (
          <label key={name} className="flex min-h-14 items-center gap-3 rounded-xl border bg-muted/50 px-4 py-2.5 text-muted-foreground">
            <input type="radio" name="payment" value={name.toLowerCase()} disabled className="size-[18px] dark:[color-scheme:dark]" />
            <CreditCard className="size-5 shrink-0" aria-hidden="true" />
            <span className="flex-1 font-medium">{name}</span>
            <span className="text-sm">{t.soon}</span>
          </label>
        ))}
      </div>
    </fieldset>
  );
}

const inputCls =
  "h-12 w-full rounded-xl border border-input bg-background px-4 text-base outline-none transition-[border-color,box-shadow] focus:border-primary focus:ring-3 focus:ring-ring/20 aria-invalid:border-destructive";

function Field({ id, label, error, children }: { id: string; label: string; error?: string; children: React.ReactNode }) {
  return (
    <div>
      <label htmlFor={id} className="mb-1.5 block text-sm font-medium">
        {label}
      </label>
      {children}
      {error && (
        <p className="mt-1.5 text-sm text-destructive" role="alert">
          {error}
        </p>
      )}
    </div>
  );
}
