"use client";
// Savat: localStorage'da saqlanadi, barcha komponentlar useCart() orqali bir xil holatni ko'radi.
import { useSyncExternalStore } from "react";
import type { Product } from "./types";

export interface CartItem {
  productId: number;
  title: string;
  price: number;
  image: string;
  stock: number;
  quantity: number;
}

const KEY = "cart";
const EVENT = "cart-change";
const EMPTY: CartItem[] = [];
let cache: { raw: string | null; items: CartItem[] } = { raw: null, items: EMPTY };

function read(): CartItem[] {
  let raw: string | null = null;
  try {
    raw = localStorage.getItem(KEY);
  } catch {}
  if (raw === cache.raw) return cache.items;
  let items = EMPTY;
  try {
    items = raw ? (JSON.parse(raw) as CartItem[]) : EMPTY;
  } catch {}
  cache = { raw, items };
  return items;
}

function write(items: CartItem[]) {
  try {
    localStorage.setItem(KEY, JSON.stringify(items));
  } catch {}
  window.dispatchEvent(new Event(EVENT));
}

function subscribe(cb: () => void) {
  window.addEventListener(EVENT, cb);
  window.addEventListener("storage", cb);
  return () => {
    window.removeEventListener(EVENT, cb);
    window.removeEventListener("storage", cb);
  };
}

export function useCart() {
  const items = useSyncExternalStore(subscribe, read, () => EMPTY);
  const count = items.reduce((s, i) => s + i.quantity, 0);
  const total = items.reduce((s, i) => s + i.price * i.quantity, 0);
  return { items, count, total };
}

export function addToCart(p: Product, quantity = 1) {
  const items = read();
  const existing = items.find((i) => i.productId === p.id);
  if (existing) return setQuantity(p.id, existing.quantity + quantity);
  write([
    ...items,
    { productId: p.id, title: p.title, price: p.price, image: p.image, stock: p.stock, quantity: Math.min(quantity, p.stock) },
  ]);
}

export function setQuantity(productId: number, quantity: number) {
  const items = read();
  if (quantity <= 0) return removeFromCart(productId);
  write(items.map((i) => (i.productId === productId ? { ...i, quantity: Math.min(quantity, i.stock) } : i)));
}

/** +1 / -1: tez-tez bosilganda ham joriy (saqlangan) son asosida hisoblanadi. */
export function changeQuantity(productId: number, delta: number) {
  const item = read().find((i) => i.productId === productId);
  if (item) setQuantity(productId, item.quantity + delta);
}

export function removeFromCart(productId: number) {
  write(read().filter((i) => i.productId !== productId));
}

export function clearCart() {
  write([]);
}
