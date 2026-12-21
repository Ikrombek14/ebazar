// EGASI: Doniyor — server va client komponentlar uchun sof yordamchilar (localStorage'ga tegmaydi)
import { API_ORIGIN } from "@/lib/api";
import type { OrderStatus } from "@/lib/types";

export function imageUrl(image: string): string {
  if (!image) return "https://placehold.co/400x400?text=Rasm";
  if (/^(https?:|data:|blob:)/.test(image)) return image;
  return API_ORIGIN + image;
}

export function formatPrice(n: number): string {
  return n.toLocaleString("ru-RU").replace(/,/g, " ") + " so'm";
}

export function formatDate(iso: string): string {
  const d = new Date(iso);
  const p = (x: number) => String(x).padStart(2, "0");
  return `${p(d.getDate())}.${p(d.getMonth() + 1)}.${d.getFullYear()} ${p(d.getHours())}:${p(d.getMinutes())}`;
}

export const STATUS_LABEL: Record<OrderStatus, string> = {
  new: "Yangi",
  shipping: "Yo'lda",
  delivered: "Yetkazildi",
  cancelled: "Bekor qilindi",
};

export const STATUS_STYLE: Record<OrderStatus, string> = {
  new: "bg-blue-50 text-blue-700 ring-blue-200",
  shipping: "bg-amber-50 text-amber-700 ring-amber-200",
  delivered: "bg-emerald-50 text-emerald-700 ring-emerald-200",
  cancelled: "bg-zinc-100 text-zinc-600 ring-zinc-200",
};

/** Joriy statusdan keyin qaysi statuslarga o'tish mumkin. */
export const NEXT_STATUS: Record<OrderStatus, OrderStatus[]> = {
  new: ["shipping", "cancelled"],
  shipping: ["delivered", "cancelled"],
  delivered: [],
  cancelled: [],
};
