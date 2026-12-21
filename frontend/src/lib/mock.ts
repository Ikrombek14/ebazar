// Soxta ma'lumot — backend tayyor bo'lguncha ishlatiladi (NEXT_PUBLIC_USE_MOCK=true).
// Rasmlar: Unsplash (bepul litsenziya), faqat sinov uchun. Haqiqiy rasmlar sotuvchidan keladi.
import type { Category, Product } from "./types";

const img = (id: string) => `https://images.unsplash.com/photo-${id}?w=600&h=600&fit=crop&q=75&auto=format`;

export const mockCategories: Category[] = [
  { id: 1, name: "Elektronika", slug: "elektronika" },
  { id: 2, name: "Kiyim va poyabzal", slug: "kiyim" },
  { id: 3, name: "Uy-ro'zg'or", slug: "uy-rozgor" },
  { id: 4, name: "Go'zallik", slug: "gozallik" },
  { id: 5, name: "Aksessuarlar", slug: "aksessuarlar" },
];

export const mockProducts: Product[] = [
  { id: 1, title: "Samsung Galaxy S21 Ultra", description: "12/256 GB, qora. Ikki SIM, 5000 mAh batareya.", price: 4500000, stock: 12, image: img("1610945415295-d9bbf067e59c"), category: { id: 1, name: "Elektronika" }, seller: { id: 1, name: "Texno Do'kon" }, createdAt: "2026-12-22T09:00:00.000Z" },
  { id: 2, title: "Simsiz quloqchin", description: "Bluetooth 5.3, shovqinni pasaytirish, 30 soat ishlaydi.", price: 389000, stock: 25, image: img("1505740420928-5e560c06d30e"), category: { id: 1, name: "Elektronika" }, seller: { id: 1, name: "Texno Do'kon" }, createdAt: "2026-12-22T09:00:00.000Z" },
  { id: 3, title: "Aqlli soat, qora", description: "Puls, qadam va uyquni o'lchaydi. Suvga chidamli.", price: 1250000, stock: 8, image: img("1546868871-7041f2a55e12"), category: { id: 1, name: "Elektronika" }, seller: { id: 1, name: "Texno Do'kon" }, createdAt: "2026-12-22T09:00:00.000Z" },
  { id: 4, title: "Noutbuk 14 dyuym", description: "16 GB xotira, 512 GB SSD, yengil korpus.", price: 9800000, stock: 4, image: img("1517336714731-489689fd1ca8"), category: { id: 1, name: "Elektronika" }, seller: { id: 1, name: "Texno Do'kon" }, createdAt: "2026-12-22T09:00:00.000Z" },
  { id: 5, title: "Smart TV 50 dyuym", description: "4K, Wi-Fi, YouTube va Netflix ilovalari bilan.", price: 5600000, stock: 6, image: img("1593359677879-a4bb92f829d1"), category: { id: 1, name: "Elektronika" }, seller: { id: 1, name: "Texno Do'kon" }, createdAt: "2026-12-22T09:00:00.000Z" },
  { id: 6, title: "Portativ kolonka", description: "Suvga chidamli, 12 soat ishlaydi.", price: 720000, stock: 15, image: img("1608043152269-423dbba4e7e1"), category: { id: 1, name: "Elektronika" }, seller: { id: 1, name: "Texno Do'kon" }, createdAt: "2026-12-22T09:00:00.000Z" },
  { id: 7, title: "Instant fotoapparat", description: "Suratni darhol chop etadi. Oq rang.", price: 1150000, stock: 3, image: img("1526170375885-4d8ecf77b99f"), category: { id: 1, name: "Elektronika" }, seller: { id: 1, name: "Texno Do'kon" }, createdAt: "2026-12-22T09:00:00.000Z" },
  { id: 8, title: "Smartfon, 128 GB", description: "6.1 dyuym ekran, ikki kamera.", price: 3200000, stock: 10, image: img("1511707171634-5f897ff02aa9"), category: { id: 1, name: "Elektronika" }, seller: { id: 1, name: "Texno Do'kon" }, createdAt: "2026-12-22T09:00:00.000Z" },
  { id: 9, title: "Charm kurtka", description: "Tabiiy charm, qora. M, L, XL o'lchamlar.", price: 1450000, stock: 7, image: img("1551028719-00167b16eac5"), category: { id: 2, name: "Kiyim va poyabzal" }, seller: { id: 2, name: "Moda Market" }, createdAt: "2026-12-22T09:00:00.000Z" },
  { id: 10, title: "Ayollar kurtkasi", description: "Kuzgi, xaki rang, S–L o'lchamlar.", price: 650000, stock: 5, image: img("1544022613-e87ca75a784a"), category: { id: 2, name: "Kiyim va poyabzal" }, seller: { id: 2, name: "Moda Market" }, createdAt: "2026-12-22T09:00:00.000Z" },
  { id: 11, title: "Yugurish krossovkasi", description: "Yengil, nafas oladigan to'r. 40–45 o'lchamlar.", price: 540000, stock: 18, image: img("1600185365926-3a2ce3cdb9eb"), category: { id: 2, name: "Kiyim va poyabzal" }, seller: { id: 2, name: "Moda Market" }, createdAt: "2026-12-22T09:00:00.000Z" },
  { id: 12, title: "Qora krossovka", description: "Kundalik kiyish uchun, yumshoq taglik.", price: 480000, stock: 0, image: img("1491553895911-0055eca6402d"), category: { id: 2, name: "Kiyim va poyabzal" }, seller: { id: 2, name: "Moda Market" }, createdAt: "2026-12-22T09:00:00.000Z" },
  { id: 13, title: "Qahva tegirmoni", description: "Elektr, 12 xil maydalash darajasi.", price: 420000, stock: 9, image: img("1570222094114-d054a817e56b"), category: { id: 3, name: "Uy-ro'zg'or" }, seller: { id: 3, name: "Uy Bozori" }, createdAt: "2026-12-22T09:00:00.000Z" },
  { id: 14, title: "Yuz uchun krem", description: "Namlantiruvchi, 50 ml. Har kungi parvarish.", price: 145000, stock: 30, image: img("1556228578-8c89e6adf883"), category: { id: 4, name: "Go'zallik" }, seller: { id: 4, name: "Gul Kosmetika" }, createdAt: "2026-12-22T09:00:00.000Z" },
  { id: 15, title: "Quyosh ko'zoynagi", description: "UV400 himoya, klassik shakl.", price: 210000, stock: 14, image: img("1572635196237-14b3f281503f"), category: { id: 5, name: "Aksessuarlar" }, seller: { id: 2, name: "Moda Market" }, createdAt: "2026-12-22T09:00:00.000Z" },
  { id: 16, title: "Aqlli soat, oq", description: "Yengil silikon tasma, 7 kun ishlaydi.", price: 890000, stock: 11, image: img("1523275335684-37898b6baf30"), category: { id: 5, name: "Aksessuarlar" }, seller: { id: 1, name: "Texno Do'kon" }, createdAt: "2026-12-22T09:00:00.000Z" },
];
