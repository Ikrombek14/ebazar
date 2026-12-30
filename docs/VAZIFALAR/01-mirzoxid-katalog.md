# 01 — Mirzoxid: katalog + xarid oynalari

- Kim: Mirzoxid (@mirzoxid89)
- Branch: `feature/katalog`
- Maqsad: mijoz oddiy katalogdan mahsulot topib, savatga solib, buyurtma bera oladi.

## Sening fayllaring (faqat shular)
- `frontend/src/app/(shop)/**`
- `frontend/src/app/orders/page.tsx`
- `frontend/src/app/(auth)/**`
- Dizayn uchun kerak bo'lsa: `frontend/public/` (logo/favicon) va `frontend/src/app/globals.css` (ranglar) — lekin globals.css umumiy fayl, o'zgartirsang MuhammadAli'ga ayt.

## Tegma
- `backend/**`, `frontend/src/app/seller/**`, `frontend/src/app/3d/**`, `docs/API.md` ga tegma.
- `frontend/src/lib/api.ts` ni o'zgartirma (umumiy fayl). Undan faqat import qil.

## Nima qilish kerak
1. Ranglar, shrift, logo/favicon ni bir xil qo'lla (`docs/UI-MATNLA.md` matnlari).
2. Bosh sahifa `(shop)/page.tsx`: mahsulotlar ro'yxati, qidiruv (`?search=`), kategoriya filtri (`?category=`), saralash.
3. Mahsulot sahifasi `(shop)/products/[id]/page.tsx`: rasm, narx, qoldiq, "Savatga qo'shish".
4. Savat + checkout: ism, telefon (+998), manzil; `POST /orders` ga yuborish; muvaffaqiyatda "Buyurtma qabul qilindi".
5. `orders/page.tsx`: "Mening buyurtmalarim" (`GET /orders/my`).
6. `(auth)`: kirish/ro'yxatdan o'tish (`POST /auth/login`, `POST /auth/register`), tokenni `localStorage` ga saqlash.
7. Bo'sh holatlar va xatolarni ko'rsat (`{ "error": "..." }`).

## API (docs/API.md)
- `GET /products?category=&search=` — mahsulotlar
- `GET /products/:id` — bitta mahsulot
- `GET /categories` — kategoriyalar
- `POST /orders` — `{ customerName, phone, address, items:[{productId, quantity}] }` (auth kerak)
- `GET /orders/my` — mening buyurtmalarim (auth kerak)
- `POST /auth/login`, `POST /auth/register`, `GET /auth/me`

## Tayyor start shabloni
Quyidagi kodni `frontend/src/app/(shop)/page.tsx` ga qo'yib boshlashing mumkin (Next.js 16 / React 19 / Tailwind 4). Bu ishlaydigan asos; keyin dizayn va sahifalarni kengaytirasan.

```tsx
"use client";

import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import { API_ORIGIN, api, ApiError } from "@/lib/api";

type Category = { id: number; name: string; slug: string };
type Product = {
  id: number;
  title: string;
  description: string;
  price: number;
  stock: number;
  image: string | null;
  category: { id: number; name: string };
  seller?: { id: number; name: string };
};

type CartItem = { productId: number; title: string; price: number; quantity: number; image: string | null };

const CART_KEY = "ebazar_cart";

function readCart(): CartItem[] {
  if (typeof window === "undefined") return [];
  try {
    return JSON.parse(localStorage.getItem(CART_KEY) || "[]") as CartItem[];
  } catch {
    return [];
  }
}

function writeCart(items: CartItem[]) {
  localStorage.setItem(CART_KEY, JSON.stringify(items));
}

function formatPrice(price: number) {
  return price.toString().replace(/\B(?=(\d{3})+(?!\d))/g, " ") + " so'm";
}

export default function ShopHomePage() {
  const [products, setProducts] = useState<Product[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [search, setSearch] = useState("");
  const [activeCategory, setActiveCategory] = useState<number | "all">("all");
  const [cart, setCart] = useState<CartItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");

  useEffect(() => {
    setCart(readCart());
  }, []);

  useEffect(() => {
    api<Category[]>("/categories")
      .then(setCategories)
      .catch(() => setCategories([]));
  }, []);

  useEffect(() => {
    const params = new URLSearchParams();
    if (search.trim()) params.set("search", search.trim());
    if (activeCategory !== "all") params.set("category", String(activeCategory));
    const qs = params.toString();
    setLoading(true);
    setError("");
    api<Product[]>(`/products${qs ? `?${qs}` : ""}`)
      .then(setProducts)
      .catch((e: unknown) => {
        const msg = e instanceof ApiError ? e.message : "Serverda nosozlik — qayta urinib ko'ring";
        setError(msg);
        setProducts([]);
      })
      .finally(() => setLoading(false));
  }, [search, activeCategory]);

  const cartCount = useMemo(() => cart.reduce((sum, i) => sum + i.quantity, 0), [cart]);

  function addToCart(product: Product) {
    if (product.stock <= 0) return;
    const next = [...cart];
    const found = next.find((i) => i.productId === product.id);
    if (found) {
      if (found.quantity < product.stock) found.quantity += 1;
    } else {
      next.push({
        productId: product.id,
        title: product.title,
        price: product.price,
        quantity: 1,
        image: product.image,
      });
    }
    setCart(next);
    writeCart(next);
    setNotice("Savatga qo'shildi ✓");
    setTimeout(() => setNotice(""), 1500);
  }

  return (
    <main className="mx-auto max-w-6xl p-4 sm:p-6">
      <header className="mb-6 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <p className="text-sm text-gray-500">Ebazar</p>
          <h1 className="text-2xl font-semibold text-gray-900">Bugungi xaridingiz — Ebazar'da</h1>
        </div>
        <Link
          href="/orders"
          className="inline-flex items-center gap-2 self-start rounded-lg border border-gray-200 px-4 py-2 text-sm hover:bg-gray-50"
        >
          Savat <span className="rounded-full bg-emerald-600 px-2 py-0.5 text-xs text-white">{cartCount}</span>
        </Link>
      </header>

      <div className="mb-4 grid gap-3 sm:grid-cols-[1fr_220px]">
        <input
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Mahsulotni qidirish..."
          className="w-full rounded-lg border border-gray-300 px-4 py-2 outline-none focus:border-emerald-500"
        />
        <select
          value={activeCategory}
          onChange={(e) => setActiveCategory(e.target.value === "all" ? "all" : Number(e.target.value))}
          className="rounded-lg border border-gray-300 px-4 py-2 outline-none focus:border-emerald-500"
        >
          <option value="all">Barcha kategoriyalar</option>
          {categories.map((c) => (
            <option key={c.id} value={c.id}>
              {c.name}
            </option>
          ))}
        </select>
      </div>

      {notice && <p className="mb-3 text-sm text-emerald-700">{notice}</p>}
      {error && <p className="mb-3 rounded-lg bg-red-50 px-4 py-2 text-sm text-red-700">{error}</p>}
      {loading && <p className="text-sm text-gray-500">Yuklanmoqda...</p>}

      {!loading && products.length === 0 && !error && (
        <div className="rounded-xl border border-dashed border-gray-300 p-10 text-center">
          <p className="font-medium text-gray-800">Mahsulot topilmadi</p>
          <p className="mt-1 text-sm text-gray-500">Boshqa kalit so'z bilan urinib ko'ring.</p>
        </div>
      )}

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {products.map((product) => (
          <article key={product.id} className="overflow-hidden rounded-xl border border-gray-200 bg-white">
            <div className="flex h-44 items-center justify-center bg-gray-100">
              {product.image ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img
                  src={product.image.startsWith("http") ? product.image : `${API_ORIGIN}${product.image}`}
                  alt={product.title}
                  className="h-full w-full object-cover"
                />
              ) : (
                <span className="text-sm text-gray-400">Rasm yo'q</span>
              )}
            </div>
            <div className="p-4">
              <p className="text-xs text-gray-500">{product.category?.name}</p>
              <h2 className="mt-1 font-medium text-gray-900">{product.title}</h2>
              <p className="mt-2 text-lg font-semibold text-gray-900">{formatPrice(product.price)}</p>
              <p className="mt-1 text-sm text-gray-500">
                {product.stock > 0 ? `${product.stock} dona mavjud` : "Bu mahsulot tugagan"}
              </p>
              <div className="mt-4 flex gap-2">
                <button
                  onClick={() => addToCart(product)}
                  disabled={product.stock <= 0}
                  className="flex-1 rounded-lg bg-emerald-600 px-3 py-2 text-sm font-medium text-white hover:bg-emerald-700 disabled:cursor-not-allowed disabled:bg-gray-300"
                >
                  Savatga qo'shish
                </button>
                <Link
                  href={`/products/${product.id}`}
                  className="rounded-lg border border-gray-300 px-3 py-2 text-sm hover:bg-gray-50"
                >
                  Ko'rish
                </Link>
              </div>
            </div>
          </article>
        ))}
      </div>
    </main>
  );
}
```

## AI agentiga copy-paste prompt
Quyidagini o'z agentingga yubor:

```text
Avval AGENTS.md, ROADMAP.md, docs/API.md, docs/UI-MATNLA.md va docs/VAZIFALAR/01-mirzoxid-katalog.md ni o'qi.
Men Mirzoxidman, rol: xarid oynalari + dizayn. Branch: feature/katalog.
Faqat frontend/src/app/(shop)/**, frontend/src/app/orders/page.tsx, frontend/src/app/(auth)/** fayllarini o'zgartir.
Boshqa faylga tegma, docs/API.md formatini o'zgartirma, yangi kutubxona qo'shishdan oldin so'ra.
Birinchi vazifa: 01-mirzoxid-katalog.md dagi start shablonini asos qilib bosh sahifani ishlat, keyin mahsulot sahifasi, savat/checkout, login/register, mening buyurtmalarimni qil. Interfeys o'zbekcha bo'lsin.
```

## Qabul mezoni
- Bosh sahifada mahsulotlar ko'rinadi, qidiruv va kategoriya ishlaydi.
- Mahsulotni savatga qo'shish mumkin, savat soni ko'rinadi.
- Checkout ism/telefon/manzil bilan buyurtma beradi va "Buyurtma qabul qilindi" ko'rsatadi.
- Kirish/ro'yxatdan o'tish ishlaydi, "Mening buyurtmalarim" ro'yxatni ko'rsatadi.
- Mobil ko'rinish buzilmaydi, xato holatlari `{ "error": "..." }` dan o'qiladi.
