"use client";
// Saralanganlar: faqat brauzerda (localStorage), mahsulot id'lari ro'yxati. Backend so'ralmaydi.
import { useSyncExternalStore } from "react";

const KEY = "favorites";
const EVENT = "favorites-change";
const EMPTY: number[] = [];
let cache: { raw: string | null; ids: number[] } = { raw: null, ids: EMPTY };

function read(): number[] {
  let raw: string | null = null;
  try {
    raw = localStorage.getItem(KEY);
  } catch {}
  if (raw === cache.raw) return cache.ids;
  let ids = EMPTY;
  try {
    const parsed: unknown = raw ? JSON.parse(raw) : [];
    if (Array.isArray(parsed)) ids = parsed.filter((x): x is number => typeof x === "number");
  } catch {}
  cache = { raw, ids };
  return ids;
}

function write(ids: number[]) {
  try {
    localStorage.setItem(KEY, JSON.stringify(ids));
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

/** Eng oxirgi qo'shilgan birinchi turadi. */
export function useFavorites() {
  return useSyncExternalStore(subscribe, read, () => EMPTY);
}

export function useIsFavorite(id: number) {
  return useSyncExternalStore(subscribe, () => read().includes(id), () => false);
}

/** Qo'shadi yoki olib tashlaydi; yangi holatni qaytaradi. */
export function toggleFavorite(id: number): boolean {
  const ids = read();
  const on = !ids.includes(id);
  write(on ? [id, ...ids] : ids.filter((x) => x !== id));
  return on;
}
