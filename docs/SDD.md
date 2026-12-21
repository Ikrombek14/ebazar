# SDD — Ebazar loyiha spetsifikatsiyasi

> **Software Design Document** · Versiya 1.0 · 2026-12-21
> Muallif: MuhammadAli (@mxamidullaev858-art) · Holat: jamoa uchun
> Tez ko'rish: [ROADMAP.md](../ROADMAP.md) · [ROLLAR.md](ROLLAR.md) · [API.md](API.md)

---

## 1. Loyiha haqida qisqa

**Ebazar** — onlayn bozor (marketplace): **sotuvchilar mahsulot joylaydi, xaridorlar savatga solib buyurtma beradi.**

**Mijoz (birinchi buyurtmachi):** **InBazar** — Toshkentda **10 filial** bilan ishlaydigan kiyim-kechak/poyabzal bozori.

| Fakt | Qiymat |
|---|---|
| Telegram kanal | `@inbazaruz` — **9 620 obunachi**, 3 120 rasm, 2 630 video |
| Telefonlar | `+998909469494`, `+998970138888` |
| Filiallar | 10 ta (manzillar `@Adres_inbazar` kanalida) |
| Kafolat | 3–6 oy, almashtirish/qaytarish |
| Veb-sayt / onlayn sotuv | **Yo'q** — shu loyiha ular uchun |
| Domen | **SavdoGo** (boshliq o'zi sozlaydi) |
| To'lov (Payme/Click) | Ikrom (boshliq) oxirida o'zi sozlaydi |

**Hozirgi sotuv logikasi:** Telegram post → telefon qo'ng'iroq → qo'lda kelishuv → yetkazish.
**Maqsad:** sayt/panel orqali onlayn buyurtma → avtomatik hisob-kitob.

---

## 2. Model va rollar

```
SOTUVCHI                    EBazar                      XARIDOR
mahsulot qo'shadi   →   katalogda ko'rinadi   →   savatga soladi
buyurtmani ko'radi  ←   buyurtma yaratiladi   ←   buyurtma beradi
statusni o'zgartiradi →   xabar/push           →   kuzatadi
```

| Rol | Kim uchun | Asosiy imkoniyat |
|---|---|---|
| **Xaridor** (`buyer`) | Mijozlar | Katalog, qidiruv, savat, buyurtma, "Mening buyurtmalarim" |
| **Sotuvchi** (`seller`) | Do'konlar | Ro'yxatdan o'tish, o'z mahsulotini qo'shish/tahrirlash, buyurtmalarni ko'rish/status |
| **Admin** (`admin`) | Jamoa | Barcha mahsulot/buyurtmalar, foydalanuvchilar (faqat seed orqali) |

---

## 3. Bugungi MVP (1 kunlik hajm) — kim nima qiladi

**Asosiy ssenariy (shu ishlasa — kun muvaffaqiyatli):**
`Ro'yxatdan o'tish → mahsulotni ko'rish → savatga qo'shish → buyurtma berish → sotuvchi buyurtmani ko'radi va statusni o'zgartiradi`

| Blok | Vazifa | Ega | Branch |
|---|---|---|---|
| Baza | 5 ta jadval (users, categories, products, orders, order_items), Prisma migratsiya, seed | Abdulloh | `feature/db-auth` |
| Auth | register / login / me, JWT, `requireAuth` / `requireSeller` | Abdulloh | `feature/db-auth` |
| API: mahsulotlar | categories, products (list/get/create/update/delete), rasm yuklash | Muzaffar | `feature/products-api` |
| API: buyurtmalar | POST /orders (narx bazadan, stock−), my, seller, status | Samandar | `feature/orders-api` |
| Web: xaridor | Header/Footer, katalog, mahsulot, savat, checkout, "qabul qilindi" | Ibrohim | `feature/front-katalog` |
| Web: auth + sotuvchi | login/register, "Mening buyurtmalarim", sotuvchi paneli (mahsulot + buyurtmalar) | Doniyor | `feature/front-seller` |
| Dizayn | rang/shrift, logo, 5 ta ekran maketi | Mirzoxid | `design/ui` |
| Deploy | bazа (Neon/Supabase), backend hosting, Vercel, CI | J.S | `feature/devops` |
| QA | `docs/TEST.md`, regress, Issue ochish | No Name | `qa/test` |
| Dokumentatsiya | README, API kuzatuv, UI matnlari, qo'llanma | MuhammadAli | `docs/hujjatlar` |
| Boshqaruv | nazorat nuqtalari, merge, demo | Ikrom | `main` |

> Batafsil kunlik jadval → [ROADMAP.md](../ROADMAP.md) · Tez qo'llanma → [ROLLAR.md](ROLLAR.md)

---

## 4. Funksional talablar (MVP)

| ID | Talab | Boshlovchi |
|---|---|---|
| FR-1 | Ro'yxatdan o'tish (telefon+parol), rol: buyer/seller | Abdulloh |
| FR-2 | Kirish / chiqish, token saqlash | Doniyor |
| FR-3 | Kategoriya ro'yxati | Muzaffar |
| FR-4 | Mahsulotlar ro'yxati: `?category=`, `?search=` | Muzaffar |
| FR-5 | Mahsulot kartasi (rasm, narx, sotuvchi, qoldiq) | Ibrohim |
| FR-6 | Savat (localStorage): qo'shish/o'chirish/miqdor | Ibrohim |
| FR-7 | Buyurtma berish (ism, telefon, manzil) → `POST /orders` | Ibrohim + Samandar |
| FR-8 | "Mening buyurtmalarim" | Doniyor |
| FR-9 | Sotuvchi: o'z mahsulotlari CRUD + rasm | Muzaffar + Doniyor |
| FR-10 | Sotuvchi: buyurtmalarni ko'rish + status (`new→shipping→delivered/cancelled`) | Samandar + Doniyor |
| FR-11 | Telefon formati `+998...`, narx butun son (so'm) | Barcha |
| FR-12 | Interfeys tili: **o'zbekcha (lotin)** | Barcha |

---

## 5. Funksional bo'lmagan talablar (NFR)

| ID | Talab |
|---|---|
| NFR-1 | Xato javobi doim `{ "error": "..." }` ([API.md](API.md)) |
| NFR-2 | `.env` commit qilinmaydi; `DATABASE_URL` faqat shaxsiy xabar orqali |
| NFR-3 | `main` ga to'g'ridan push yo'q — faqat PR |
| NFR-4 | Mobil ko'rinish (360px) ishlaydi — kampaniya telefonlardan keladi |
| NFR-5 | Asosiy sahifalar 3 soniyada ochiladi (rasm WebP, lazy-load) |

---

## 6. Arxitektura va texnologiyalar

```
Brauzer (mobil/PC)
   │
   ▼
Next.js frontend (Vercel)  ──fetch──►  Express API (Render/VPS)  ──►  PostgreSQL (Neon/Supabase/server)
   │                                        │
   └── src/lib/api.ts (yagona nuqta)        ├── Prisma (src/db.js)
                                            ├── JWT auth (middleware)
                                            └── uploads/ (rasmlar)
```

| Qatlam | Texnologiya | Ega |
|---|---|---|
| Frontend | Next.js (App Router, TS, `src/`), Tailwind, shadcn/ui | Ibrohim, Doniyor |
| Backend | Node.js + **Express 5** (ES modules), **Prisma + PostgreSQL** | Abdulloh, Muzaffar, Samandar |
| Baza | PostgreSQL (Neon/Supabase yoki serverdagi) | J.S → Abdulloh |
| Deploy | Vercel (frontend), Render/Railway/VPS (backend), CI — GitHub Actions | J.S |
| Server (zaxira) | `161.97.134.205` (Ubuntu 24.04, Node+pm2+Nginx tayyor) | J.S |

---

## 7. Ma'lumotlar bazasi

→ [DATABASE.md](DATABASE.md) (Abdullohning egalligi — nomlarni o'zgartirmang)

```
users(id, name, phone, passwordHash, role)
categories(id, name, slug)
products(id, title, description, price, stock, image, categoryId, sellerId)
orders(id, buyerId, customerName, phone, address, total, status)
order_items(id, orderId, productId, title, price, quantity)
```

---

## 8. API

→ [API.md](API.md) — **yagona shartnoma**. O'zgartirish kerak bo'lsa: guruhda kelishiladi → API.md yangilanadi → frontend moslashadi.

---

## 9. Keyingi bosqichlar (MVP dan keyin)

| Bosqich | Ishlar | Ega |
|---|---|---|
| **1. InBazar integratsiyasi** | InBazar katalogini yuklash (10 filial, real tovarlar), filial manzillari, kafolat matnlari | Ikrom + MuhammadAli |
| **2. To'lov** | **Payme / Click** — boshliq o'zi sozlaydi (merchant kalitlari) | Ikrom (boshliq) |
| **3. Domen** | **SavdoGo** domeniga ulash, HTTPS | J.S + Ikrom (boshliq) |
| **4. Telegram** | Yangi buyurtma → kanal/botga xabar (`src/telegram.js`) | Samandar (bonus) |
| **5. Bildirishnoma** | SMS (Eskiz.uz) yoki Telegram orqali status xabari | Samandar |
| **6. Mobil ilova** | Flutter/React Native (alohida sprint) | Jamoa kelishadi |
| **7. Yetkazib berish** | Kuryer statuslari, filial bo'yicha stok | Samandar + Abdulloh |

---

## 10. Xavflar

| Xavf | Yechim |
|---|---|
| Boshqa odamning faylini o'zgartirish → conflict | [ROLLAR.md](ROLLAR.md) dagi fayllar chegarasi; kerak bo'lsa guruhda so'rang |
| API kechiksa → frontend to'xtaydi | `mock.ts` bilan ishlash (ROADMAP'da ko'zlangan) |
| Baza kechiksa → hammasi kutadi | Abdulloh **10:30 gacha** PR ochadi (nazorat nuqtasi) |
| Deploy kechiksa | J.S birinchi deployni 13:00 gacha qiladi |
| `.env` sirsi tarqalmasligi | Hech qachon commit qilmaslik; `DATABASE_URL` shaxsiy xabar orqali |

---

## 11. Ochiq savollar

| Savol | Holat |
|---|---|
| Domen nomi | ✅ **SavdoGo** — boshliq sozlaydi |
| Payme/Click | ✅ Ikrom (boshliq) **oxirida** o'zi sozlaydi |
| InBazar filiallar ro'yxati | ⏳ CSV kerak (`@Adres_inbazar` dan) |
| Kuryer logikasi | ⏳ MVP'da qo'lda, keyin avtomatlashtirish |
| Mobil ilova muddati | ⏳ Jamoa kelishadi |

---

*Boshqa hujjatlar: [ROLLAR.md](ROLLAR.md) · [UI-MATNLA.md](UI-MATNLA.md) · [API.md](API.md) · [DATABASE.md](DATABASE.md) · [TEST.md](TEST.md)*
