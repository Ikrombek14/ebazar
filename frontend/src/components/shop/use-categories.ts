"use client";
import { useEffect, useSyncExternalStore } from "react";
import { getCategories } from "@/lib/shop-data";
import type { Category } from "@/lib/types";

// Kategoriyalar bir marta yuklanadi va hamma joyda qayta ishlatiladi.
// Server har doim bo'sh ro'yxat chizadi — gidratatsiya mos keladi.
const EMPTY: Category[] = [];
let cached: Category[] = EMPTY;
let pending: Promise<void> | null = null;
const listeners = new Set<() => void>();

function load() {
  pending ??= getCategories()
    .then((c) => {
      cached = c;
      listeners.forEach((l) => l());
    })
    .catch(() => {
      pending = null;
    });
}

function subscribe(cb: () => void) {
  listeners.add(cb);
  return () => listeners.delete(cb);
}

export function useCategories() {
  useEffect(load, []);
  return useSyncExternalStore(subscribe, () => cached, () => EMPTY);
}
