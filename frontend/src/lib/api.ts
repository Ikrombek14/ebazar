// UMUMIY FAYL — barcha API chaqiruvlari shu yerdan o'tadi.
// O'zgartirish kerak bo'lsa, Ibrohim va Doniyor kelishib oladi.

const BASE = process.env.NEXT_PUBLIC_API_URL || "http://localhost:4000/api";

export const API_ORIGIN = BASE.replace(/\/api$/, ""); // rasm manzili uchun: API_ORIGIN + product.image

export class ApiError extends Error {
  constructor(public status: number, message: string) {
    super(message);
  }
}

function getToken(): string | null {
  if (typeof window === "undefined") return null;
  return localStorage.getItem("token");
}

export async function api<T>(path: string, options: RequestInit = {}): Promise<T> {
  const headers = new Headers(options.headers);
  const token = getToken();
  if (token) headers.set("Authorization", `Bearer ${token}`);
  if (options.body && !(options.body instanceof FormData)) {
    headers.set("Content-Type", "application/json");
  }

  const res = await fetch(BASE + path, { ...options, headers });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) throw new ApiError(res.status, data.error || "Xatolik yuz berdi");
  return data as T;
}

// Misollar:
//   api<Product[]>("/products?search=samsung")
//   api<Order>("/orders", { method: "POST", body: JSON.stringify(payload) })
//   api<Product>("/products", { method: "POST", body: formData })
