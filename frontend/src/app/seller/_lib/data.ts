// EGASI: Doniyor — sotuvchi paneli va "Mening buyurtmalarim" uchun ma'lumot qatlami.
// NEXT_PUBLIC_USE_MOCK=true bo'lsa localStorage'dagi soxta ma'lumot, aks holda docs/API.md bo'yicha haqiqiy API.

import { api, ApiError } from "@/lib/api";
import { getUser, USE_MOCK } from "@/lib/auth";
import { mockCategories, mockProducts } from "@/lib/mock";
import type { Category, Order, OrderStatus, Product } from "@/lib/types";

// ---------- yordamchilar ----------

export * from "./format";

export function errorMessage(e: unknown): string {
  if (e instanceof ApiError) return e.message;
  if (e instanceof Error && e.message === "Failed to fetch") return "Serverga ulanib bo'lmadi";
  return "Xatolik yuz berdi";
}

// ---------- soxta ombor ----------

const P_KEY = "mock_products";
const O_KEY = "mock_orders";

const seedOrders: Order[] = [
  {
    id: 101,
    status: "new",
    customerName: "Ali Valiyev",
    phone: "+998900000002",
    address: "Toshkent, Chilonzor 5-kvartal, 12-uy",
    total: 9_280_000,
    items: [
      { productId: 1, title: "Samsung Galaxy A55", price: 4_500_000, quantity: 2 },
      { productId: 3, title: "Elektr choynak", price: 280_000, quantity: 1 },
    ],
    createdAt: "2026-12-22T12:00:00.000Z",
  },
  {
    id: 100,
    status: "shipping",
    customerName: "Dilnoza Karimova",
    phone: "+998911234567",
    address: "Samarqand, Registon ko'chasi 7",
    total: 280_000,
    items: [{ productId: 3, title: "Elektr choynak", price: 280_000, quantity: 1 }],
    createdAt: "2026-12-21T15:30:00.000Z",
  },
  {
    id: 99,
    status: "delivered",
    customerName: "Ali Valiyev",
    phone: "+998900000002",
    address: "Toshkent, Chilonzor 5-kvartal, 12-uy",
    total: 4_500_000,
    items: [{ productId: 1, title: "Samsung Galaxy A55", price: 4_500_000, quantity: 1 }],
    createdAt: "2026-12-20T10:15:00.000Z",
  },
];

function load<T>(key: string, seed: T): T {
  const raw = localStorage.getItem(key);
  return raw ? (JSON.parse(raw) as T) : seed;
}
function store<T>(key: string, value: T) {
  localStorage.setItem(key, JSON.stringify(value));
}
const delay = () => new Promise((r) => setTimeout(r, 250));

function me() {
  const u = getUser();
  if (!u) throw new ApiError(401, "Avval tizimga kiring");
  return u;
}

function fileToDataUrl(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const r = new FileReader();
    r.onload = () => resolve(r.result as string);
    r.onerror = () => reject(r.error);
    r.readAsDataURL(file);
  });
}

async function mockSave(form: FormData, existing?: Product): Promise<Product> {
  const u = me();
  const get = (k: string) => form.get(k);
  const file = get("image");
  const categoryId = get("categoryId");
  const category = categoryId
    ? mockCategories.find((c) => c.id === Number(categoryId))
    : undefined;
  const base: Product = existing ?? {
    id: Date.now(),
    title: "",
    description: "",
    price: 0,
    stock: 0,
    image: "",
    category: { id: 0, name: "" },
    seller: { id: u.id, name: u.name },
    createdAt: new Date().toISOString(),
  };
  return {
    ...base,
    title: (get("title") as string) ?? base.title,
    description: (get("description") as string) ?? base.description,
    price: get("price") != null ? Number(get("price")) : base.price,
    stock: get("stock") != null ? Number(get("stock")) : base.stock,
    category: category ? { id: category.id, name: category.name } : base.category,
    image: file instanceof File && file.size > 0 ? await fileToDataUrl(file) : base.image,
  };
}

// ---------- kategoriyalar ----------

export async function getCategories(): Promise<Category[]> {
  if (USE_MOCK) return mockCategories;
  return api<Category[]>("/categories");
}

// ---------- mahsulotlar ----------

export async function getMyProducts(): Promise<Product[]> {
  if (!USE_MOCK) return api<Product[]>("/products/mine");
  await delay();
  const u = me();
  return load(P_KEY, mockProducts).filter((p) => p.seller.id === u.id);
}

export async function getProduct(id: number): Promise<Product> {
  if (!USE_MOCK) return api<Product>(`/products/${id}`);
  await delay();
  const p = load(P_KEY, mockProducts).find((x) => x.id === id);
  if (!p) throw new ApiError(404, "Mahsulot topilmadi");
  return p;
}

export async function createProduct(form: FormData): Promise<Product> {
  if (!USE_MOCK) return api<Product>("/products", { method: "POST", body: form });
  await delay();
  const p = await mockSave(form);
  store(P_KEY, [p, ...load(P_KEY, mockProducts)]);
  return p;
}

export async function updateProduct(id: number, form: FormData): Promise<Product> {
  if (!USE_MOCK) return api<Product>(`/products/${id}`, { method: "PUT", body: form });
  await delay();
  const all = load(P_KEY, mockProducts);
  const old = all.find((x) => x.id === id);
  if (!old) throw new ApiError(404, "Mahsulot topilmadi");
  if (old.seller.id !== me().id) throw new ApiError(403, "Bu sizning mahsulotingiz emas");
  const p = await mockSave(form, old);
  store(P_KEY, all.map((x) => (x.id === id ? p : x)));
  return p;
}

export async function deleteProduct(id: number): Promise<void> {
  if (!USE_MOCK) {
    await api<{ ok: true }>(`/products/${id}`, { method: "DELETE" });
    return;
  }
  await delay();
  store(P_KEY, load(P_KEY, mockProducts).filter((x) => x.id !== id));
}

// ---------- buyurtmalar ----------

export async function getSellerOrders(): Promise<Order[]> {
  if (!USE_MOCK) return api<Order[]>("/orders/seller");
  await delay();
  me();
  return load(O_KEY, seedOrders);
}

export async function getMyOrders(): Promise<Order[]> {
  if (!USE_MOCK) return api<Order[]>("/orders/my");
  await delay();
  const u = me();
  return load(O_KEY, seedOrders).filter((o) => o.phone === u.phone);
}

export async function updateOrderStatus(id: number, status: OrderStatus): Promise<Order> {
  if (!USE_MOCK) {
    return api<Order>(`/orders/${id}/status`, {
      method: "PATCH",
      body: JSON.stringify({ status }),
    });
  }
  await delay();
  const all = load(O_KEY, seedOrders);
  const o = all.find((x) => x.id === id);
  if (!o) throw new ApiError(404, "Buyurtma topilmadi");
  const updated = { ...o, status };
  store(O_KEY, all.map((x) => (x.id === id ? updated : x)));
  return updated;
}
