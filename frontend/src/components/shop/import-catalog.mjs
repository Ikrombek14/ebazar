// DummyJSON (ochiq sinov katalogi, Tanla ham shuni ishlatadi) -> Ebazar mock katalogi.
// Ishlatish: node import-catalog.mjs <chiqish-fayli.json>
import { writeFileSync } from "node:fs";

const out = process.argv[2];
const RATE = 12800; // 1 USD ≈ 12 800 so'm, faqat namuna uchun
const r1000 = (n) => Math.max(1000, Math.round(n / 1000) * 1000);

// slug -> [id, o'zbekcha nom]; tartib = katalogdagi tartib
const CATS = [
  ["smartphones", "Smartfonlar"], ["laptops", "Noutbuklar"], ["tablets", "Planshetlar"],
  ["mobile-accessories", "Aksessuarlar"], ["fragrances", "Atirlar"], ["beauty", "Kosmetika"],
  ["skin-care", "Teri parvarishi"], ["womens-dresses", "Ayollar ko'ylagi"], ["tops", "Koftalar"],
  ["womens-bags", "Sumkalar"], ["womens-shoes", "Ayollar poyabzali"], ["womens-watches", "Ayollar soati"],
  ["womens-jewellery", "Zargarlik"], ["mens-shirts", "Erkaklar ko'ylagi"], ["mens-shoes", "Erkaklar poyabzali"],
  ["mens-watches", "Erkaklar soati"], ["sunglasses", "Ko'zoynaklar"], ["sports-accessories", "Sport"],
  ["furniture", "Mebel"], ["home-decoration", "Uy bezaklari"], ["kitchen-accessories", "Oshxona"],
  ["groceries", "Oziq-ovqat"], ["motorcycle", "Mototsikllar"], ["vehicle", "Avtomobillar"],
];
const catId = Object.fromEntries(CATS.map(([slug], i) => [slug, i + 1]));
const catName = Object.fromEntries(CATS.map(([slug, name]) => [slug, name]));

// inglizcha matn o'rniga sonlar: interfeys ularni uch tilda o'zi yozadi
const SHIP = {
  "Ships overnight": [1, 1], "Ships in 1-2 business days": [1, 2], "Ships in 3-5 business days": [3, 5],
  "Ships in 1 week": [7, 7], "Ships in 2 weeks": [14, 14], "Ships in 1 month": [30, 30],
};
// kunlarda; 0 = yo'q, -1 = umrbod
const WARRANTY = {
  "No warranty": 0, "1 week warranty": 7, "1 month warranty": 30, "3 months warranty": 90, "6 months warranty": 180,
  "1 year warranty": 365, "2 year warranty": 730, "3 year warranty": 1095, "5 year warranty": 1825, "Lifetime warranty": -1,
};
const must = (map, key) => {
  if (!(key in map)) throw new Error("Noma'lum qiymat: " + key);
  return map[key];
};

const res = await fetch("https://dummyjson.com/products?limit=0&select=title,description,category,price,discountPercentage,rating,stock,brand,images,thumbnail,reviews,shippingInformation,returnPolicy,warrantyInformation");
const { products } = await res.json();

const sellerIds = new Map();
const items = products.map((p) => {
  const seller = p.brand || "Ebazar Market";
  if (!sellerIds.has(seller)) sellerIds.set(seller, sellerIds.size + 1);
  const old = r1000(p.price * RATE);
  const discount = Math.round(p.discountPercentage);
  return {
    id: p.id,
    title: p.title,
    description: p.description,
    price: discount > 0 ? r1000(old * (1 - discount / 100)) : old,
    stock: p.stock,
    image: p.thumbnail,
    category: { id: catId[p.category], name: catName[p.category] },
    seller: { id: sellerIds.get(seller), name: seller },
    createdAt: "2026-12-22T09:00:00.000Z",
    // faqat mock: API.md da yo'q, bo'lsa ko'rsatiladi
    oldPrice: discount > 0 ? old : undefined,
    discount: discount > 0 ? discount : undefined,
    // reyting = shu mahsulot sharhlarining o'rtachasi, sahifadagi sharhlar bilan mos keladi
    rating: Math.round((p.reviews.reduce((a, r) => a + r.rating, 0) / p.reviews.length) * 10) / 10,
    reviews: p.reviews.map((r) => ({ rating: r.rating, text: r.comment, name: r.reviewerName, date: r.date.slice(0, 10) })),
    shipDays: must(SHIP, p.shippingInformation),
    returnDays: parseInt(p.returnPolicy) || 0,
    warrantyDays: must(WARRANTY, p.warrantyInformation),
    images: p.images.slice(0, 4),
  };
});

const categories = CATS.map(([slug, name], i) => ({
  id: i + 1,
  name,
  slug,
  image: items.find((p) => p.category.id === i + 1)?.image,
}));

writeFileSync(out, JSON.stringify({ categories, products: items }));
console.log(`${items.length} mahsulot, ${categories.length} toifa -> ${out}`);
