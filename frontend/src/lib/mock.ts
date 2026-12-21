// Soxta ma'lumot — backend tayyor bo'lguncha ishlatiladi (NEXT_PUBLIC_USE_MOCK=true).
import type { Category, Product } from "./types";

export const mockCategories: Category[] = [
  { id: 1, name: "Elektronika", slug: "elektronika" },
  { id: 2, name: "Kiyim", slug: "kiyim" },
  { id: 3, name: "Uy-ro'zg'or", slug: "uy-rozgor" },
];

export const mockProducts: Product[] = [
  {
    id: 1,
    title: "Samsung Galaxy A55",
    description: "8/256 GB, qora",
    price: 4500000,
    stock: 12,
    image: "https://placehold.co/400x400?text=A55",
    category: { id: 1, name: "Elektronika" },
    seller: { id: 1, name: "Texno Do'kon" },
    createdAt: "2026-12-22T09:00:00.000Z",
  },
  {
    id: 2,
    title: "Erkaklar kurtkasi",
    description: "Qishki, L o'lcham",
    price: 650000,
    stock: 5,
    image: "https://placehold.co/400x400?text=Kurtka",
    category: { id: 2, name: "Kiyim" },
    seller: { id: 2, name: "Moda Market" },
    createdAt: "2026-12-22T09:00:00.000Z",
  },
  {
    id: 3,
    title: "Elektr choynak",
    description: "1.7 L, metall",
    price: 280000,
    stock: 20,
    image: "https://placehold.co/400x400?text=Choynak",
    category: { id: 3, name: "Uy-ro'zg'or" },
    seller: { id: 1, name: "Texno Do'kon" },
    createdAt: "2026-12-22T09:00:00.000Z",
  },
];
