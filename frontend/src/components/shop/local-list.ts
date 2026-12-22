"use client";
// Brauzerda (localStorage) saqlanadigan ro'yxatlar uchun umumiy asos: saralangan, yaqinda ko'rilgan, saqlangan qidiruv.
import { useSyncExternalStore } from "react";

export function createLocalList<T extends string | number>(key: string, type: "string" | "number") {
  const event = `${key}-change`;
  const empty: T[] = [];
  let cache: { raw: string | null; list: T[] } = { raw: null, list: empty };

  function read(): T[] {
    let raw: string | null = null;
    try {
      raw = localStorage.getItem(key);
    } catch {}
    if (raw === cache.raw) return cache.list;
    let list = empty;
    try {
      const parsed: unknown = raw ? JSON.parse(raw) : [];
      if (Array.isArray(parsed)) list = parsed.filter((x): x is T => typeof x === type);
    } catch {}
    cache = { raw, list };
    return list;
  }

  function write(list: T[]) {
    try {
      localStorage.setItem(key, JSON.stringify(list));
    } catch {}
    window.dispatchEvent(new Event(event));
  }

  function subscribe(cb: () => void) {
    window.addEventListener(event, cb);
    window.addEventListener("storage", cb);
    return () => {
      window.removeEventListener(event, cb);
      window.removeEventListener("storage", cb);
    };
  }

  /** Qo'shadi yoki olib tashlaydi; yangi holatni qaytaradi. Eng oxirgisi birinchi turadi. */
  function toggle(item: T): boolean {
    const list = read();
    const on = !list.includes(item);
    write(on ? [item, ...list] : list.filter((x) => x !== item));
    return on;
  }

  const useList = () => useSyncExternalStore(subscribe, read, () => empty);
  const useHas = (item: T) => useSyncExternalStore(subscribe, () => read().includes(item), () => false);

  return { read, write, toggle, useList, useHas };
}
