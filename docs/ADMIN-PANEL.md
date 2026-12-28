# 06 — Admin / Sotuvchi panel tuzilishi

**Versiya:** 1.0 · **Kirish:** `admin.inbazar.uz` (Nginx bilan himoyalangan) · **Rollar:** admin, manager, seller, warehouse, moderator

> Web-panel **Next.js** da yorliq (dashboard) ko'rinishida, bir xil API orqali ishlaydi.

---

## 1. Umumiy tuzilish

```
┌────────────────────────────────────────────────────┐
│ InBazar Admin            [🔔3] [Ali (Admin)] [⚙] │
├──────────┬─────────────────────────────────────────┤
│ Dashboard│                                          │
│ Buyurtmalar│              Asosiy maydon              │
│ Katalog  │                                          │
│  ├ Kategoriyalar                                   │
│  ├ Mahsulotlar                                     │
│  └ Variantlar/Stok                                  │
│ Filiallar│                                          │
│ Foydalanuvchilar                                    │
│ Aksiyalar/Kuponlar                                  │
│ Sharhlar │                                          │
│ Hisobotlar│                                         │
│ Sozlamalar│                                         │
│ Audit    │                                          │
└──────────┴─────────────────────────────────────────┘
```

---

## 2. Dashboard

| Blok | Ma'lumot | Matn |
|---|---|---|
| Bugungi savdo | summa + % farq | Bugungi savdo |
| Bugungi buyurtmalar | soni | Bugungi buyurtmalar |
| O'rtacha chek | summa | O'rtacha chek |
| Kutilayotgan | tasdiqlash kerak | Tasdiqlashni kutmoqda |
| Grafik | 7 / 30 kunlik savdo | Savdo dinamikasi |
| Ommabop tovarlar | top-5 | Eng ko'p sotilganlar |
| Filiallar kesimida | jadval | Filiallar bo'yicha savdo |
| Oxirgi buyurtmalar | 10 ta | So'nggi buyurtmalar |

**Bo'sh holat:** `Hozircha ma'lumot yo'q — birinchi buyurtma kelgach ko'rinadi`

---

## 3. Buyurtmalar

| Element | Matn |
|---|---|
| Sarlavha | Buyurtmalar |
| Filtrlar | Holat · Filial · Sana oralig'i · Kanal (web/app/admin) · Qidiruv |
| Filtr (placeholder) | Buyurtma raqami yoki telefon |
| Jadval ustunlari | № · Mijoz · Telefon · Filial · Jami · Holat · Sana · Amallar |
| Amallar | Ko'rish · Qabul qilish · Rad etish · Status · Chiqarish (PDF) |
| Qabul qilish | Buyurtma qabul qilindi |
| Rad etish sabablari | Tovar mavjud emas · Manzil noto'g'ri · Mijoz rad etdi · Boshqa |
| Status o'zgartirish | Statusni o'zgartirish |
| Status tugmalari | Tasdiqlandi · Tayyorlandi · Yo'lga chiqdi · Yetkazildi |
| Bekor qilish | Buyurtma bekor qilinsinmi? (sabab majburiy) |
| Bo'sh holat | Buyurtmalar yo'q |

**Buyurtma ochiq ko'rinishi:**
- Mijoz ma'lumotlari, manzil, izoh
- Tovarlar ro'yxati (o'lcham, miqdor, narx)
- To'lov ma'lumoti (holati, tranzaksiya)
- Status tarixi (kim, qachon, o'zgartirdi)
- Amallar: Chiqarish (chek) · Qaytarish · Kuzatish

---

## 4. Katalog

### 4.1 Kategoriyalar
| Amal | Matn |
|---|---|
| Qo'shish | Kategoriya qo'shish |
| Forma | Nom (uz) · Nom (ru) · Slug · Rasm · Ota-kategoriya · Tartib · SEO |
| O'chirish | Kategoriyani o'chirishmi? Faol mahsulotlar bo'lsa — o'chirib bo'lmaydi |

### 4.2 Mahsulotlar
| Amal | Matn |
|---|---|
| Qo'shish | Mahsulot qo'shish |
| Forma (1/3) | Kategoriya · Nom (uz/ru) · Tavsif · Brend · Jins · Material |
| Forma (2/3) | Rasmlar (ko'p), video · Kafolat (oy) · Qaytarish sharti |
| Forma (3/3) | Variantlar (o'lcham/rang/narx) · SKU · Tannarx (faqat admin) · SEO |
| Tugmalar | Saqlash · Saqlash va davom etish · Bekor qilish |
| Import | Excel'dan import |
| Import (format) | Namuna: `nom, kategoriya, o'lcham, rang, narx, eski_narx, sku, tavsif` |
| Import natijasi | 128 ta mahsulot qo'shildi, 3 ta xato |
| O'chirish | Mahsulot o'chirilsinmi? (narxlantirish yashiriladi) |
| Bo'sh holat | Mahsulotlar yo'q — birinchi mahsulotni qo'shing |

### 4.3 Stok
| Element | Matn |
|---|---|
| Jadval | Mahsulot · O'lcham · SKU · Ombor · Filial 1..10 · Jami |
| Qidiruv | SKU yoki nom bo'yicha qidirish |
| Tahrirlash | Qoldiqni o'zgartirish |
| Kam qolganda | ⚠️ Min. qiymatdan pastda (ogohlantirish) |
| Jo'natma | Filialga jo'natish |

---

## 5. Filiallar

| Element | Matn |
|---|---|
| Sarlavha | Filiallar (10) |
| Forma | Nom · Manzil · Xarita koordinatasi · Telefon · Ish vaqti · Yetkazish zonasi |
| Amallar | Tahrirlash · Faollashtirish/O'chirish · Savdo hisoboti |
| O'chirish | Filial o'chirilsinmi? Faol buyurtmalari bo'lsa — faqat yashirish |

---

## 6. Foydalanuvchilar va rollar

| Element | Matn |
|---|---|
| Sarlavha | Foydalanuvchilar |
| Jadval | Ism · Telefon · Rol · Buyurtmalar · Ro'yxatdan o'tgan sana |
| Rol o'zgartirish | Rolni o'zgartirish (tasdiq talab qiladi) |
| Rollar | Mijoz · Sotuvchi · Filial menejeri · Omborchi · Moderator · Admin |
| Bloklash | Foydalanuvchini bloklashmi? |

---

## 7. Aksiyalar, kuponlar, bannerlar

| Modul | Elementlar |
|---|---|
| Kuponlar | Kod · Turi (foiz/yakka summa) · Minimal buyurtma · Muddati · Limit · Faollik |
| | Tugmalar: Kupon qo'shish · Nusxalash · O'chirish |
| Bannerlar | Rasm (1200×400) · Havola · Joylashuv (bosh sahifa/kategoriya) · Tartib · Muddat |
| Aksiyalar | Sarlavha · Chegirma foizi · Boshlanishi/Tugashi · Faollik |

**Bo'sh holatlar:** `Kuponlar yo'q` · `Bannerlar yo'q` · `Aksiyalar yo'q`

---

## 8. Sharhlar (moderatsiya)

| Element | Matn |
|---|---|
| Filtr | Kutilayotgan · Tasdiqlangan · Rad etilgan |
| Kartochka | Mahsulot · Mijoz · ★★★★★ · Matn · Rasm |
| Amallar | Tasdiqlash · Rad etish (sabab) |
| Rad etish sabablari | Reklama · Haqorat · Maqsadsiz · Rasm mos emas |

---

## 9. Hisobotlar

| Hisobot | Ustunlar | Eksport |
|---|---|---|
| Savdo (kunlik/oylik) | Sana · Buyurtmalar · Summa · O'rtacha chek | Excel / PDF |
| Filiallar kesimida | Filial · Buyurtmalar · Savdo · O'sish | Excel |
| Tovarlar kesimida | Tovar · Sotilgan · Summa · Qoldiq | Excel |
| Kanallar (web/app/admin) | Kanal · Buyurtmalar · ulushi | Excel |
| Qaytarishlar | Buyurtma · Sabab · Summa | Excel |

---

## 10. Sozlamalar

| Kalit | Tavsif | Misol qiymat |
|---|---|---|
| Sayt nomi | Brend | InBazar |
| Telefonlar | Aloqa | +998909469494 |
| Yetkazish narxi | Toshkent bo'ylab | 20 000 so'm |
| Bepul yetkazish | Chegirma chegarasi | 500 000 so'm |
| SMS provayderi | Eskiz.uz | API kaliti |
| To'lov | Payme/Click | Merchant ID |
| Til | Faol tillar | uz, ru |

---

## 11. Audit

| Element | Matn |
|---|---|
| Sarlavha | Audit jurnali |
| Jadval | Kim · Amal · Ob'ekt · Sana · IP |
| Filtr | Foydalanuvchi · Amal · Sana |

---

## 12. Xavfsizlik talablari (panel uchun)

1. Kirish faqat `admin.inbazar.uz` — IP cheklovi (kerak bo'lsa)
2. 2FA majburiy (admin) — Telegram kod yoki TOTP
3. Har bir amal RBAC orqali tekshiriladi
4. Muhim amallar (narx, rol, o'chirish) — audit logga yoziladi
5. 15 daqiqa idle → avtomatik chiqish
