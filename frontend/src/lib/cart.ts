"use client";

import { useSyncExternalStore } from "react";
import type { Product } from "./types";

const CART_KEY = "ebazar:cart";
const EVENT = "ebazar:cart";

export interface CartLine {
  productId: number;
  title: string;
  price: number;
  image: string;
  stock: number;
  quantity: number;
}

function emit() {
  if (typeof window !== "undefined") window.dispatchEvent(new Event(EVENT));
}

function subscribe(callback: () => void) {
  window.addEventListener(EVENT, callback);
  window.addEventListener("storage", callback);
  return () => {
    window.removeEventListener(EVENT, callback);
    window.removeEventListener("storage", callback);
  };
}

function snapshot(): string {
  if (typeof window === "undefined") return "[]";
  return localStorage.getItem(CART_KEY) || "[]";
}

function read(): CartLine[] {
  try {
    const parsed = JSON.parse(snapshot());
    return Array.isArray(parsed) ? (parsed as CartLine[]) : [];
  } catch {
    return [];
  }
}

function write(lines: CartLine[]) {
  localStorage.setItem(CART_KEY, JSON.stringify(lines));
  emit();
}

export function addToCart(product: Product, quantity = 1) {
  const lines = read();
  const found = lines.find((line) => line.productId === product.id);
  const next = Math.min(product.stock, (found?.quantity ?? 0) + quantity);
  if (next <= 0) return;
  if (found) {
    found.quantity = next;
    found.price = product.price;
    found.stock = product.stock;
  } else {
    lines.push({
      productId: product.id,
      title: product.title,
      price: product.price,
      image: product.image,
      stock: product.stock,
      quantity: next,
    });
  }
  write(lines);
}

export function setQuantity(productId: number, quantity: number) {
  const lines = read();
  const line = lines.find((item) => item.productId === productId);
  if (!line) return;
  const next = Math.min(line.stock, Math.max(0, Math.floor(quantity)));
  if (next === 0) {
    write(lines.filter((item) => item.productId !== productId));
  } else {
    line.quantity = next;
    write(lines);
  }
}

export function clearCart() {
  write([]);
}

export function useCart(): CartLine[] {
  const snap = useSyncExternalStore(subscribe, snapshot, () => "[]");
  try {
    const parsed = JSON.parse(snap);
    return Array.isArray(parsed) ? (parsed as CartLine[]) : [];
  } catch {
    return [];
  }
}

export function som(value: number): string {
  return `${new Intl.NumberFormat("uz-UZ").format(value)} so'm`;
}
