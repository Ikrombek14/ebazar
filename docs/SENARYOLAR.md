# 07 — Foydalanuvchi senaryolari (User Stories & Journeys)

**Versiya:** 1.0 · **Qamrov:** Mijoz · Sotuvchi · Admin · Kuryer (2-bosqich)

> Har bir senaryo: **Shart (Given)** → **Qadam-qadam** → **Natija** → **API bog'lanishi**
> API nomlari → [`02-REST-API.md`](02-REST-API.md)

---

## A. Mijoz (Customer)

### A1 — Ro'yxatsiz katalogga kirish 🔴
**Shart:** Mijoz saytga kiradi, ro'yxatdan o'tmagan.

1. Bosh sahifa ochiladi (bannerlar, kategoriyalar, aksiyalar)
2. Kategoriyaga o'tadi → mahsulotlar ro'yxati (filtr+sort)
3. Mahsulot kartasini ochadi → o'lcham/rang tanlaydi
4. "Savatga" bosadi → savatda ko'radi
5. "Buyurtmani rasmiylashtirish" → telefon raqam kiritadi
6. SMS kod tasdiqlanadi → buyurtma yaratiladi

**Natija:** Buyurtma `pending` holatida, raqam `IB-2026-XXXXXX`
**API:** `GET /products` · `POST /auth/sms/send` · `POST /orders/guest`

### A2 — To'liq ro'yxatdan o'tish 🔴
1. "Kirish" → telefon → SMS kod
2. Yangi foydalanuvchi avtomat yaratiladi (`role=customer`)
3. Kabinet ochiladi: buyurtmalar, manzillar, sevimlilar

**Natija:** JWT (access+refresh) · profil saqlanadi
**API:** `POST /auth/sms/verify` · `GET /auth/me`

### A3 — Onlayn to'lov (Payme) 🔴
1. Savat → checkout → "Payme" tanlanadi
2. `POST /orders` → `checkout_url` qaytariladi
3. Mijoz Payme ilovasida to'laydi
4. Payme webhook → `payments.status = paid`
5. Buyurtma `confirmed` ga o'tadi + SMS/push

**Natija:** To'lov tasdiqlangan buyurtma
**API:** `POST /orders` · `POST /webhooks/payme`

### A4 — Filialdan olib ketish 🔴
1. Checkout'da "Filialdan olib ketish" → filial tanlanadi (xaritada)
2. To'lov (onlayn yoki filialda naqd)
3. Status: `confirmed → preparing → delivered` (olganida)
4. Mijoz filialga keladi, raqamni aytadi

**API:** `GET /branches` · `POST /orders` (`delivery_method=pickup`)

### A5 — Buyurtmani kuzatish 🔴
1. "Buyurtmalarim" → ro'yxat → buyurtma kartasi
2. Status tarixi ko'rinadi: `Kutilmoqda → Tasdiqlandi → ...`
3. Push yoki SMS keladi

**API:** `GET /orders/:id`

### A6 — Qaytarish arizasi 🟡
1. Buyurtma kartasi → "Qaytarish"
2. Sabab tanlanadi (o'lcham mos kelmadi / sifat / boshqa) + izoh
3. Status `return_requested` → admin tasdiqlaydi → `returned`

**API:** `POST /orders/:id/return`

### A7 — Sevimlilar va taqqoslash 🟡
1. Mahsulotda ❤️ bosadi → sevimlilarga qo'shiladi
2. "Sevimlilarim" da ro'yxat saqlanadi

**API:** `POST /user/wishlist`

### A8 — Sharh qoldirish 🟡
1. Yetkazilgan buyurtma → "Sharh qoldirish"
2. ★★★★★ + matn + rasm → moderatsiyaga ketadi
3. Tasdiqlangach → mahsulot sahifasida ko'rinadi

**API:** `POST /products/:id/reviews`

---

## B. Sotuvchi / Kassir (Seller)

### B1 — Buyurtmani qabul qilish 🔴
1. Panelga kiradi → "Kutilayotgan buyurtmalar" (filiali bo'yicha)
2. Buyurtmani ochadi → mijoz, manzil, tovarlar
3. Mavjudlikni tekshiradi (stok)
4. "Qabul qilish" → status `confirmed`
5. Mijozga SMS: "Buyurtmangiz tasdiqlandi"

**API:** `GET /seller/orders` · `POST /seller/orders/:id/accept`

### B2 — Rad etish 🔴
1. Tovar mavjud emas → "Rad etish" + sabab
2. Status `cancelled` + mijozga xabar

**API:** `POST /seller/orders/:id/reject`

### B3 — Qo'lda buyurtma yaratish 🔴 (do'konda)
1. "Yangi buyurtma" → mijoz telefoni (mavjud bo'lmasa — yangi)
2. Tovarlarni qo'shadi (o'lcham, miqdor)
3. Olib ketish/naqd → "Saqlash"
4. Buyurtma `delivered` (darhol berilganda)

**API:** `POST /seller/orders`

### B4 — Stokni ko'rish 🔴
1. "Stok" → filiali bo'yicha qoldiq
2. Kam qolganda ogohlantirish → omborga so'rov

**API:** `GET /seller/stock`

---

## C. Omborchi (Warehouse)

### C1 — Filialga jo'natma 🟡
1. "Jo'natma yaratish" → filial + mahsulotlar + miqdor
2. Qoldiqni kamaytiradi (`branch_id=0` → filial)
3. Filial menejeri xabar oladi

### C2 — Tovar qabul qilish 🟡
1. Yetib kelgan tovarni qabul qilish → stokka qo'shish
2. Excel import yoki qo'lda

---

## D. Admin

### D1 — Katalogni boshqarish 🔴
1. "Mahsulotlar" → "Qo'shish"
2. Kategoriya, nom, tavsif, rasmlar, variantlar (o'lcham×narx)
3. "Saqlash" → saytga darhol chiqadi

### D2 — Buyurtmani boshqarish 🔴
1. Dashboard'da "Tasdiqlashni kutmoqda" → buyurtma
2. Mijoz ma'lumotini ko'radi → tasdiqlaydi
3. Filialga avtomatik tushadi (yoki qo'lda biriktiradi)
4. Statusni yangilaydi → mijozga push/SMS

### D3 — Narx o'zgartirish 🔴
1. Mahsulot → variant → narx/eski narx
2. Saqlash → audit logga yoziladi, saytga darhol ta'sir qiladi

### D4 — Hisobot olish 🟡
1. "Hisobotlar" → sana oralig'i, filial, kanal
2. Excel export → tahlil

---

## E. Kuryer (2-bosqich)

### E1 — Yetkazma ro'yxati 🟡
1. Ilovada "Bugungi yetkazmalar" ro'yxati
2. Har bir buyurtma → manzil + telefon + "Yo'lga chiqdim"
3. Yetkazganda → "Yetkazildi" + (naqd bo'lsa) to'lovni tasdiqlash

---

## F. Asosiy yo'l (Happy path) — bir qarashda

```
Mijoz                    Server                     Filial/Admin
  │  Saytga kiradi          │                            │
  ├────────────────────────►│                            │
  │  Katalog → Savat        │                            │
  ├────────────────────────►│                            │
  │  Buyurtma + SMS kod     │                            │
  ├────────────────────────►│                            │
  │  Payme'da to'laydi      │                            │
  ├────────────► Payme ────►│ webhook → to'landi         │
  │                         ├───────────────────────────►│
  │  "Tasdiqlandi" push     │◄──── status=confirmed ─────┤
  │◄────────────────────────┤                            │
  │  "Yo'lda" push          │                           Kuryer
  │◄────────────────────────┤◄───────────────────────────┤
  │  "Yetkazildi" + sharh   │                            │
  │◄────────────────────────┤                            │
```

---

## G. Cheklov va xato senaryolari 🔴

| # | Holat | Tuzilishi |
|---|---|---|
| G1 | Stok tugadi | Savatdan avtomat o'chirish + xabar: "Tovar tugadi" |
| G2 | Kupon yaroqsiz | Xato: "Kupon kodi yaroqsiz" (savat saqlanadi) |
| G3 | To'lov bekor | Buyurtma `pending` → "Qayta urinish" yoki boshqa usul |
| G4 | SMS limiti | "5 marta noto'g'ri kod — 10 daqiqadan so'ng urinib ko'ring" |
| G5 | Internet uzilgan | Checkout ma'lumotlari saqlanadi, qayta urinish mumkin |
| G6 | Dublikat buyrutma | 10 daqiqa ichida bir xil savat → ogohlantirish |
