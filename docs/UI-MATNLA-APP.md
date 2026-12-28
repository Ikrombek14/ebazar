# 05 — Mobil ilova uchun to'liq matnlar (Flutter)

**Versiya:** 1.0 · **Til:** o'zbekcha (asosiy) · **Platforma:** Android + iOS

> Web ([`04-UI-matnlar-web.md`](04-UI-matnlar-web.md)) bilan **bir xil ohang va terminologiya** — farq faqat mobil qulaylik uchun qisqartmalar.

---

## 1. Splash va Onboarding

| Ekran | Element | Matn |
|---|---|---|
| Splash | Logotip yonida | **InBazar** |
| Splash | Tagline | Ishonchli bozor |
| Onboarding 1 | Sarlavha | **10 filial siz xizmatda** |
| | Matn | Sizga yaqin filialdan oling yoki uyimga yetkazib berishga buyurtma bering. |
| Onboarding 2 | Sarlavha | **Kafolat 3–6 oy** |
| | Matn | Har bir tovarga kafolat. O'lcham mos kelmagan bo'lsa — almashtiramiz. |
| Onboarding 3 | Sarlavha | **Tez va quloy to'lov** |
| | Matn | Payme, Click, karta yoki naqd — o'zingizga quloyini tanlang. |
| Tugma | | **Boshlash** |
| Chiqish (ixtiyoriy) | | Keyinroq |

---

## 2. Kirish (Login)

| Element | Matn |
|---|---|
| Sarlavha | Kirish |
| Matn | Telefon raqamingizni kiriting — SMS kod yuboramiz |
| Maydon | Telefon raqam |
| Placeholder | +998 90 123 45 67 |
| Tugma | **Kod olish** |
| Kod ekrani sarlavhasi | Kodni kiriting |
| Kod yordami | `+998 90 *** 45 67` raqamiga yuborildi |
| Kod inputi | — — — — |
| Qayta yuborish | Qayta yuborish (01:45) |
| Kodni qabul qilish | Tasdiqlash |
| Xato: noto'g'ri kod | Kod noto'g'ri. Qayta urinib ko'ring. |
| Xato: muddat | Kod muddati tugagan. Yangi kod oling. |
| Xato: ko'p urinish | 5 marta noto'g'ri kiritildi. 10 daqiqadan so'ng qayta urinib ko'ring. |
| Xato: raqam | Telefon raqamni to'g'ri kiriting |
| Davom etish (shart) | Davom etish orqali **Shartlar va maxfiylik siyosati**ga rozilik bildirasiz |

---

## 3. Asosiy ekranlar (Tab bar)

| Tab | Matn |
|---|---|
| 1 | **Bosh sahifa** |
| 2 | **Katalog** |
| 3 | **Savat** |
| 4 | **Buyurtmalarim** |
| 5 | **Profil** |

---

## 4. Bosh sahifa

| Blok | Matnlar |
|---|---|
| Qidiruv placeholder | Mahsulotni qidirish... |
| Banner (slider) | *(rasm + matn — admin panelidan boshqariladi)* |
| Kategoriyalar | Kategoriyalar · Barchasini ko'rish |
| Aksiyalar | Aksiyadagi tovarlar · Barchasini ko'rish |
| Yangi kelganlar | Yangi kelganlar |
| Afzalliklar | 10 filial · Kafolat 3–6 oy · Almashtirish · Quloy to'lov |
| Filiallar | Filiallarimiz · Xaritada ko'rish |

---

## 5. Katalog

| Element | Matn |
|---|---|
| Sarlavha | Katalog |
| Qidiruv | Qidirish |
| Filtr | Filtr |
| Saralash | Saralash |
| Saralash variantlari | Yangi kelganlar · Narx (arzon→qimmat) · Narx (qimmat→arzon) · Ommabop · Chegirmalar |
| Filtrlar | Narx · O'lcham · Rang · Filial · Faqat mavjudlar · Chegirmadagilar |
| Tugma | Natijalarni ko'rish (137) |
| Tozalash | Filtrlarni tozalash |
| Natija soni | 137 ta mahsulot |
| Bo'sh holat | Mahsulot topilmadi |
| Bo'sh yordam | Boshqa so'z bilan qidiring yoki filtrlarni o'zgartiring |

---

## 6. Mahsulot sahifasi

| Element | Matn |
|---|---|
| Narx | 195 000 so'm |
| Eski narx | 240 000 so'm |
| Chegirma | −19% |
| O'lcham tanlash | O'lchamni tanlang |
| O'lcham yo'q | Bu o'lchamda mavjud emas |
| Rang | Rang |
| Miqdor | Miqdor |
| **Savatga** | Savatga qo'shish |
| **Hozir buyurtma** | Hozir buyurtma berish |
| Sevimli | Sevimlilarga qo'shish · Sevimlilardan o'chirish |
| Kafolat | Kafolat: 6 oy |
| Qaytarish | 7 kun ichida almashtirish |
| Filial stoki | Qaysi filialda bor |
| Filial natijasi | Chilonzor filialida — 3 dona |
| Yo'q holat | Barcha filiallarda mavjud emas |
| Yetkazish | Yetkazib berish 20 000 so'm · Filialdan olib ketish bepul |
| Tablar | Tavsif · Sharhlar · Yetkazib berish |
| O'xshash | O'xshash mahsulotlar |

---

## 7. Savat

| Element | Matn |
|---|---|
| Sarlavha | Savat |
| Bo'sh | **Savat bo'sh** |
| Bo'sh matn | Katalogdan yoqqan tovarni qo'shing |
| Tugma | Xaridni boshlash |
| O'chirish (sheet) | Tovarni o'chirishmi? |
| | O'chirish · Bekor qilish |
| Jami | Tovarlar jami |
| Yetkazish | Yetkazib berish |
| Kupon | Kupon kodi |
| Qo'llash | Qo'llash |
| **To'lov uchun jami** | To'lov uchun jami |
| Tugma | Buyurtmani rasmiylashtirish |

---

## 8. Buyurtma berish (Checkout)

| Qadam | Element | Matn |
|---|---|---|
| 1 | Sarlavha | Yetkazish usuli |
| | Variant | Kuryer orqali · Filialdan olib ketish (bepul) · Pochta orqali |
| 2 | Sarlavha | Manzil va aloqa |
| | Maydonlar | Ism · Telefon · Viloyat · Tuman · Ko'cha · Uy · Izoh |
| | Kod | Tasdiqlash kodini kiriting |
| | Vaqt | Yetkazish vaqtini tanlang |
| 3 | Sarlavha | To'lov |
| | Variantlar | Payme · Click · Uzcard/Humo · Yetkazishda naqd |
| Tugma | | **Buyurtmani tasdiqlash** |
| Rozilik | | Shartlar va qaytarish qoidalari bilan tanishdim |

---

## 9. Buyurtma holatlari (statuslar)

| Status | Sarlavha | Qisqa matn |
|---|---|---|
| pending | Kutilmoqda | Qabul qilinishini kutyapmiz |
| confirmed | Tasdiqlandi | Tayyorlash boshlandi |
| preparing | Tayyorlanmoqda | Tovarlar yig'ilmoqda |
| shipping | Yo'lda | Kuryer yo'lda |
| delivered | Yetkazildi | Sharh qoldiring! |
| cancelled | Bekor qilindi | — |
| return_requested | Qaytarilmoqda | So'rov ko'rib chiqilmoqda |
| returned | Qaytarildi | — |

**Buyurtma kartasi:** `IB-2026-004471` · sana · jami · holat · Kuzatish tugmasi

---

## 10. Profil

| Bo'lim | Matnlar |
|---|---|
| Menyu | Buyurtmalarim · Manzillarim · Sevimlilarim · Kuponlarim · Sozlamalar · Yordam · Chiqish |
| Sozlamalar | Til (O'zbekcha / Русский) · Bildirishnomalar · Ilova haqida |
| Til | Tilni tanlash |
| Push yoqish | Bildirishnomalarni yoqish |
| Push rad | Bildirishnomalar o'chirilgan — sozlamalardan yoqing |
| Chiqish | Chiqish · Ha, chiqish · Bekor qilish |
| Versiya | Versiya 1.0.0 |

---

## 11. Push-xabarlar matnlari

| Hodisa | Sarlavha | Matn |
|---|---|---|
| Buyurtma tasdiqlandi | Buyurtma tasdiqlandi ✅ | `IB-2026-004471` raqamli buyurtmangiz tasdiqlandi. Tez orada tayyorlanadi. |
| Tayyorlandi | Buyurtma tayyor 📦 | Buyurtmangiz tayyor — filialdan olishingiz yoki kuryer yo'lga chiqishini kuting. |
| Yo'lga chiqdi | Kuryer yo'lga chiqdi 🚗 | Buyurtmangiz yo'lda. yetib borishiga taxminan 30 daqiqa. |
| Yetkazildi | Buyurtma yetkazildi 🎉 | Xaridingizdan mamnun bo'lsangiz — sharh qoldiring! |
| Bekor qilingan | Buyurtma bekor qilindi | Sabab: {sabab}. Savolingiz bo'lsa — bizga qo'ng'iroq qiling. |
| Kupon | Yangi kupon 🎁 | `INBAZAR10` kodi bilan 10% chegirma. Muddati: 7 kun. |
| Yangi tovar | Yangi tovarlar keldi 👕 | Katalogda yangi kiyimlar paydo bo'ldi — ko'ring! |
| Qaytarish tasdiqlandi | Qaytarish tasdiqlandi | Qaytarish mablag'i {summa} so'm hisobingizga o'tkaziladi. |

---

## 12. Xato va ogohlantirishlar (in-app)

| Holat | Matn |
|---|---|
| Internet yo'q | **Internet aloqasi yo'q** — ulanishni tekshiring |
| Server xatosi | Serverda nosozlik — birozdan so'ng qayta urinib ko'ring |
| Savat bo'sh | Savat bo'sh — avval tovar qo'shing |
| Stok yetarli emas | Bu o'lchamda mavjud emas — boshqasini tanlang |
| Buyurtma bekor qilindi | Buyurtma bekor qilindi |
| Saqlandi | Saqlandi ✓ |
| Kod yuborildi | SMS kod yuborildi |
| Lokatsiya ruxsati | Manzilni aniqlash uchun ruxsat bering |
| Lokatsiya rad | Lokatsiyani qo'lda kiriting |

---

## 13. Bo'sh ekranlar

| Ekran | Sarlavha | Matn | Tugma |
|---|---|---|---|
| Savat | Savat bo'sh | Katalogdan yoqqan tovarni qo'shing | Xaridni boshlash |
| Buyurtmalar | Buyurtmalar yo'q | Hali buyurtma bermagansiz | Katalogni ochish |
| Sevimlilar | Sevimli yo'q | Yoqqan mahsulotni yulduzcha bilan saqlang | Katalogni ochish |
| Qidiruv natijasi | Natija yo'q | Boshqa kalit so'z bilan urinib ko'ring | Qidiruvni tozalash |

---

## 14. Tasdiqlash dialoglari

| Sabab | Sarlavha | Tugmalar |
|---|---|---|
| Savatdan o'chirish | Tovar o'chirilsinmi? | O'chirish · Bekor qilish |
| Buyurtmani bekor qilish | Buyurtma bekor qilinsinmi? | Ha, bekor qilish · Bekor qilish |
| Chiqish | Kabinetdan chiqasizmi? | Ha, chiqish · Bekor qilish |
| Ilova yahshi | Bahoyingizni bering ⭐ | Yuborish · Keyinroq |

---

## 15. Web bilan bir xil matnlar

Quyidagilar [`04-UI-matnlar-web.md`](04-UI-matnlar-web.md) hujjatida — **o'zgartirilsa ikkalasida ham** yangilanadi:

- Brend/slogan, kategoriya nomlari
- Yetkazib berish va kafolat matnlari
- Filial nomlari va ish vaqti
- Footer/aloqa matnlari (ilovada "Biz haqimizda" bo'limi)

---

*Matnlar o'zgartirilsa — versiya yangilanadi (1.0 → 1.1).*
