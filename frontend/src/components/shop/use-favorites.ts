"use client";
// Saralanganlar: faqat brauzerda (localStorage), mahsulot id'lari ro'yxati. Backend so'ralmaydi.
import { createLocalList } from "./local-list";

const store = createLocalList<number>("favorites", "number");

export const useFavorites = store.useList;
export const useIsFavorite = store.useHas;
export const toggleFavorite = store.toggle;
