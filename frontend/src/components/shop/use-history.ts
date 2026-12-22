"use client";
// Yaqinda ko'rilgan mahsulotlar va saqlangan qidiruvlar: faqat shu brauzerda turadi.
import { createLocalList } from "./local-list";

const recent = createLocalList<number>("recently-viewed", "number");
export const useRecent = recent.useList;
export function addRecent(id: number) {
  const list = recent.read();
  if (list[0] !== id) recent.write([id, ...list.filter((x) => x !== id)].slice(0, 16));
}

const searches = createLocalList<string>("saved-searches", "string");
export const useSavedSearches = searches.useList;
export const useIsSavedSearch = searches.useHas;
export const toggleSavedSearch = searches.toggle;
