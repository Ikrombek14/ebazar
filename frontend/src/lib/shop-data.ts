// Xaridor sahifalari ma'lumotni shu yerdan oladi: NEXT_PUBLIC_USE_MOCK=true bo'lsa katalog namunasi, aks holda API.
// Namuna: components/shop/catalog.json — DummyJSON ochiq sinov katalogidan (194 mahsulot, 24 toifa).
// Sotuvchi paneli o'z mock.ts faylini ishlatadi, bu fayl unga tegmaydi.
import { api, API_ORIGIN } from "./api";
import type { Category, Order, Product } from "./types";
import { loadCatalogText } from "@/components/shop/use-catalog-text";
import { rank, synonymsFor } from "@/components/shop/search";

export const USE_MOCK = process.env.NEXT_PUBLIC_USE_MOCK === "true";

/** API.md dagi Product + faqat namunada bor ixtiyoriy maydonlar. API'dan kelganda ular bo'lmaydi. */
export type ShopProduct = Product & {
  oldPrice?: number;
  discount?: number;
  rating?: number;
  images?: string[];
  reviews?: Review[];
  /** jo'natish muddati, kun: [eng kam, eng ko'p] */
  shipDays?: number[];
  /** 0 = qaytarib bo'lmaydi */
  returnDays?: number;
  /** 0 = kafolat yo'q, -1 = umrbod */
  warrantyDays?: number;
};
export type Review = { rating: number; text: string; name: string; date: string };
export type ShopCategory = Category & { image?: string };

const wait = (ms: number) => new Promise((r) => setTimeout(r, ms));
// alohida bo'lak (chunk) bo'lib, faqat kerak bo'lganda yuklanadi
// tarjimalar (catalog-i18n.json) ham birga yuklanadi: mahsulot chizilganda nomi darhol to'g'ri tilda bo'ladi
const catalog = () =>
  Promise.all([import("@/components/shop/catalog.json"), loadCatalogText()]).then(([m, tr]) => ({
    ...(m.default as { categories: ShopCategory[]; products: ShopProduct[] }),
    tr,
  }));

/** Qidiruv uchun: mahsulotning barcha tillardagi nomi va toifasi bitta qatorda. */
function haystack(p: ShopProduct, tr: Awaited<ReturnType<typeof loadCatalogText>>) {
  const pt = tr.products[p.id];
  const ct = tr.categories[p.category.id];
  return [p.title, p.category.name, p.seller.name, pt?.uz[0], pt?.ru[0], ct?.ru, ct?.en, synonymsFor(p.category.id)].join(" ");
}

/** Qidiruv maydoni ostidagi tavsiyalar: mos toifalar va eng mos mahsulotlar. */
export async function getSuggestions(query: string): Promise<{ categories: ShopCategory[]; products: ShopProduct[] }> {
  const q = query.trim();
  if (!q) return { categories: [], products: [] };
  if (USE_MOCK) {
    const { products, categories, tr } = await catalog();
    const catText = (c: ShopCategory) => [c.name, tr.categories[c.id]?.ru, tr.categories[c.id]?.en, synonymsFor(c.id)].join(" ");
    return {
      categories: rank(categories, q, catText, catText).slice(0, 3),
      products: rank(products, q, (p) => haystack(p, tr), (p) => p.title).slice(0, 6),
    };
  }
  const [cats, prods] = await Promise.all([getCategories(), getProducts({ search: q })]);
  const lq = q.toLowerCase();
  return { categories: cats.filter((c) => c.name.toLowerCase().includes(lq)).slice(0, 3), products: prods.slice(0, 6) };
}

export async function getCategories(): Promise<ShopCategory[]> {
  if (USE_MOCK) return (await catalog()).categories;
  return api<Category[]>("/categories");
}

export async function getProducts(params: { category?: string | null; search?: string | null } = {}): Promise<ShopProduct[]> {
  if (USE_MOCK) {
    const [{ products, tr }] = await Promise.all([catalog(), wait(200)]);
    const inCat = products.filter((p) => !params.category || String(p.category.id) === params.category);
    const q = params.search?.trim();
    return q ? rank(inCat, q, (p) => haystack(p, tr), (p) => p.title) : inCat;
  }
  const qs = new URLSearchParams();
  if (params.category) qs.set("category", params.category);
  if (params.search) qs.set("search", params.search);
  const s = qs.toString();
  return api<Product[]>(`/products${s ? `?${s}` : ""}`);
}

export async function getProduct(id: string): Promise<ShopProduct | null> {
  if (USE_MOCK) {
    const [{ products }] = await Promise.all([catalog(), wait(120)]);
    return products.find((p) => String(p.id) === id) ?? null;
  }
  try {
    return await api<Product>(`/products/${id}`);
  } catch {
    return null;
  }
}

export interface NewOrder {
  customerName: string;
  phone: string;
  address: string;
  items: { productId: number; quantity: number }[];
}

/** Bir nechta mahsulotni id bo'yicha (saralanganlar sahifasi uchun). */
export async function getProductsByIds(ids: number[]): Promise<ShopProduct[]> {
  if (!ids.length) return [];
  if (USE_MOCK) {
    const { products } = await catalog();
    const byId = new Map(products.map((p) => [p.id, p]));
    return ids.flatMap((id) => byId.get(id) ?? []);
  }
  const all = await Promise.all(ids.map((id) => getProduct(String(id))));
  return all.filter((p): p is ShopProduct => p !== null);
}

export async function createOrder(payload: NewOrder): Promise<Pick<Order, "id">> {
  if (USE_MOCK) {
    await wait(600);
    return { id: Math.floor(1000 + Math.random() * 9000) };
  }
  return api<Order>("/orders", { method: "POST", body: JSON.stringify(payload) });
}

/** API "/uploads/a.jpg" qaytaradi, mock esa to'liq URL. */
export const imageUrl = (src: string) => (src.startsWith("http") ? src : API_ORIGIN + src);
