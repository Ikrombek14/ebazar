// Xaridor sahifalari ma'lumotni shu yerdan oladi: NEXT_PUBLIC_USE_MOCK=true bo'lsa mock.ts, aks holda API.
import { api, API_ORIGIN } from "./api";
import { mockCategories, mockProducts } from "./mock";
import type { Category, Order, Product } from "./types";

export const USE_MOCK = process.env.NEXT_PUBLIC_USE_MOCK === "true";

const wait = (ms: number) => new Promise((r) => setTimeout(r, ms));

export async function getCategories(): Promise<Category[]> {
  if (USE_MOCK) return mockCategories;
  return api<Category[]>("/categories");
}

export async function getProducts(params: { category?: string | null; search?: string | null } = {}): Promise<Product[]> {
  if (USE_MOCK) {
    await wait(250);
    const q = params.search?.trim().toLowerCase();
    return mockProducts.filter(
      (p) =>
        (!params.category || String(p.category.id) === params.category) &&
        (!q || p.title.toLowerCase().includes(q) || p.description.toLowerCase().includes(q)),
    );
  }
  const qs = new URLSearchParams();
  if (params.category) qs.set("category", params.category);
  if (params.search) qs.set("search", params.search);
  const s = qs.toString();
  return api<Product[]>(`/products${s ? `?${s}` : ""}`);
}

export async function getProduct(id: string): Promise<Product | null> {
  if (USE_MOCK) {
    await wait(150);
    return mockProducts.find((p) => String(p.id) === id) ?? null;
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

export async function createOrder(payload: NewOrder): Promise<Pick<Order, "id">> {
  if (USE_MOCK) {
    await wait(600);
    return { id: Math.floor(1000 + Math.random() * 9000) };
  }
  return api<Order>("/orders", { method: "POST", body: JSON.stringify(payload) });
}

/** API "/uploads/a.jpg" qaytaradi, mock esa to'liq URL. */
export const imageUrl = (src: string) => (src.startsWith("http") ? src : API_ORIGIN + src);
