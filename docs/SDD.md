# SDD — Ebazar loyiha spetsifikatsiyasi

> **Software Design Document** · Versiya 2.0 · 2026-12-29
> Muallif: MuhammadAli (@mxamidullaev858-art) · **Barcha qarorlarni MuhammadAli qabul qiladi**
> ⚠️ **Yangilangan:** jamoa **5 kishi + AI** (eski ismlar — J.S, Doniyor, Muzaffar, Samandar, No Name — loihadan chiqdi). Amaliy rollar → [ROLLAR.md](ROLLAR.md) · Reja → [BOSQICHLAR.md](BOSQICHLAR.md)
> ⚠️ 4-6 bo'limlardagi "Boshlovchi" ustunidagi eski ismlar — faqat tarixiy; yangi egalik [ROLLAR.md](ROLLAR.md) da.
> Tez ko'rish: [API.md](API.md)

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
| Domen | **SavdoGo** — Ikrom sozlaydi, qaror MuhammadAli |
| To'lov (Payme/Click) | Ikrom oxirida sozlaydi, qaror MuhammadAli |

**Asosiy g'oya (29.12.2026 yangilandi):** **3D do'kon** — xaridor zalda yurib tovar tanlaydi. Kim 3D ni xohlamasa — **oddiy katalogdan** shu narsalarni xarid qila oladi. Ikkalasi bitta bazadan ishlaydi: katalog = daromad kafolati, 3D = asosiy tajriba.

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

## 3. Bugungi MVP — kim nima qiladi (yangilangan 29.12.2026)

**Asosiy ssenariy (shu ishlasa — muvaffaqiyatli):**
`Ro'yxatdan o'tish → mahsulotni ko'rish → savatga qo'shish → buyurtma berish → admin buyurtmani ko'radi va statusni o'zgartiradi`

| Blok | Vazifa | Ega | Branch |
|---|---|---|---|
| Baza + Auth | 5 ta jadval (Prisma), migratsiya, seed, register/login/me, JWT | Abdulloh + AI | `feature/admin` |
| API (server) | categories, products, orders, rasm yuklash, xavfsizlik | AI | `main` (AI) |
| Web: oddiy katalog | katalog, mahsulot, savat, checkout, "qabul qilindi", dizayn | Mirzoxid | `feature/katalog` |
| **3D do'kon** | zal, polkalar, tovar tanlash, mobilda tezlik (asosiy goya) | Ibrohim | `feature/3d-store` |
| Admin panel | Excel'dan tovar yuklash, rasmlar, polka, buyurtmalar | Abdulloh | `feature/admin` |
| Deploy, domen, to'lov, SEO | server, HTTPS, SavdoGo, Payme/Click, SEO/GEO | Ikrom | `main` |
| Dokumentatsiya, security, **qarorlar** | README, hujjatlar, audit, yakuniy qarorlar | **MuhammadAli** | `docs/hujjatlar` |

> Batafsil reja → [BOSQICHLAR.md](BOSQICHLAR.md) · Tez qo'llanma → [ROLLAR.md](ROLLAR.md)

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
| Baza | PostgreSQL (serverda yoki Neon/Supabase) | AI → Abdulloh |
| Deploy | Server (`161.97.134.205`), Nginx + pm2, HTTPS, CI | Ikrom + AI |
| Server (asosiy) | `161.97.134.205` (Ubuntu 24.04, Node+pm2+Nginx tayyor) | Ikrom + AI |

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
| **2. To'lov** | **Payme / Click** — Ikrom sozlaydi (merchant kalitlari), qaror MuhammadAli | Ikrom |
| **3. Domen** | **SavdoGo** domeniga ulash, HTTPS | Ikrom |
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
| Deploy kechiksa | Ikrom + AI birinchi deployni tezroq qiladi |
| `.env` sirsi tarqalmasligi | Hech qachon commit qilmaslik; `DATABASE_URL` shaxsiy xabar orqali |

---

## 11. Ochiq savollar

| Savol | Holat |
|---|---|
| Domen nomi | ✅ **SavdoGo** — Ikrom sozlaydi (qaror: MuhammadAli) |
| Payme/Click | ✅ Ikrom **oxirida** sozlaydi (qaror: MuhammadAli) |
| InBazar filiallar ro'yxati | ⏳ CSV kerak (`@Adres_inbazar` dan) |
| Kuryer logikasi | ⏳ MVP'da qo'lda, keyin avtomatlashtirish |
| Mobil ilova muddati | ⏳ Jamoa kelishadi |

---

*Boshqa hujjatlar: [ROLLAR.md](ROLLAR.md) · [UI-MATNLA.md](UI-MATNLA.md) · [API.md](API.md) · [DATABASE.md](DATABASE.md) · [TEST.md](TEST.md)*
