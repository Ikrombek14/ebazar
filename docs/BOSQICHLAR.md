# BOSQICHLAR — 0 dan odamlar ishlatishgacha (oddiy reja)

> Versiya 2.0 · 2026-12-29 · Muallif: MuhammadAli
> **Qarorlar: MuhammadAli qabul qiladi.** Har bosqichda **bitta maqsad** va **bitta "tayyor" belgisi** bor. Oldingi bosqich bitmasa, keyingisi boshlanmaydi.
> **G'oya:** 3D do'kon (asosiy) + oddiy katalog (kim 3D ni xohlamasa) — ikkalasi bir bazadan.
> Jamoa, vazifalar → [ROLLAR.md](ROLLAR.md) · Xavfsizlik → [SECURITY.md](SECURITY.md) · API → [API.md](API.md)

---

## 0-bosqich — Tayyorlash (hozir, 1-2 kun)

**Nima qilinadi:**
- [ ] Hamma `git clone` qildi, o'z branch'ini ochdi
- [ ] Hujjatlar bir joyda (shu `docs/`) — kim nima qiladi aniq ([ROLLAR.md](ROLLAR.md))
- [ ] `.env.example` hamma joyda bor, `.env` hech qachon repo'ga tushmaydi
- [ ] GitHub repo'da Issues/PR shablonlari yoqilgan
- [ ] Kim nima qiladi — guruhda e'lon qilindi

**Tayyor belgisi:** hamma `git pull` qilib, o'z vazifasini biladi.

---

## 1-bosqich — Baza + kirish (Abdulloh)

**Nima qilinadi:**
- [ ] PostgreSQL bazasi (Ikrom yordamida AI ochadi → `DATABASE_URL` Abdullohga **shaxsiy xabar**)
- [ ] Prisma: 5 jadval (`users, categories, products, orders, order_items`)
- [ ] `register / login / me` — parol bcrypt bilan hashlanadi, JWT token qaytariladi
- [ ] Seed: kategoriyalar, 1 ta sotuvchi, 1 ta xaridor, mahsulotlar

**Tayyor belgisi:** `POST /auth/register` va `POST /auth/login` Postman'da ishlaydi.

---

## 2-bosqich — API (AI yozadi, Abdulloh baza bilan)

**Nima qilinadi:**
- [ ] Mahsulotlar: `GET /products` (qidiruv, kategoriya), `GET /products/:id`, CRUD (faqat o'z mahsuloti)
- [ ] Buyurtmalar: `POST /orders` (narx **bazadan** olinadi, qoldiq kamayadi), status o'zgartirish
- [ ] Xato javobi doim `{ "error": "..." }` ([API.md](API.md))

**Tayyor belgisi:** Postman'da to'liq yo'l ishlaydi: ro'yxatdan o'tish → mahsulot → buyurtma.

---

## 3-bosqich — Frontend: oddiy katalog (Mirzoxid + Abdulloh)

**Nima qilinadi:**
- [ ] Dizayn: ranglar, shrift, logo (Mirzoxid)
- [ ] Katalog (oddiy ro'yxat): mahsulot → savat → checkout → "Buyurtma qabul qilindi" (Mirzoxid)
- [ ] Admin panel: Excel'dan tovar yuklash, buyurtmalar (Abdulloh)
- [ ] Avval `mock.ts` bilan, API tayyor bo'lgach haqiqiy API'ga ulanadi

**Tayyor belgisi:** brauzerda asosiy ssenariy (katalogdan xarid) visual ravishda ishlaydi.
**Muhim:** shu bosqichdagi katalog — **daromad kafolati**. 3D bo'lmasa ham sayt ishlaydi.

---

## 4-bosqich — Birlashtirish + birinchi sinov (MuhammadAli nazorati)

**Nima qilinadi:**
- [ ] Barcha branch'lardan **PR** → MuhammadAli review → `main`ga merge
- [ ] Backend + frontend lokalda birga ishlaydi
- [ ] Mirzoxid: asosiy yo'l brauzerda tekshiriladi, xatolar → **GitHub Issue**

**Tayyor belgisi:** bitta kompyuterdan to'liq xarid qilish mumkin (barcha PR'lar merge bo'lgan).

---

## 5-bosqich — Deploy (serverga joylash) — Ikrom (AI yordamida)

**Nima qilinadi:**
- [ ] Server: `161.97.134.205` (tayyor: Nginx + pm2) yoki Vercel (frontend) + backend hosting
- [ ] Baza: production PostgreSQL (serverda yoki Neon/Supabase)
- [ ] `.env` production'da alohida, **GitHub Secrets**da emas
- [ ] CI (GitHub Actions): har PR'da build + lint tekshiruvi
- [ ] **HTTPS** (Let's Encrypt) — HTTP avtomatik 302

**Tayyor belgisi:** internetdan sayt ochiladi, `https://` bilan, API ishlaydi.

---

## 6-bosqich — Domen + To'lov — Ikrom bajaradi, **qaror MuhammadAli'niki**

### Domen (SavdoGo)
1. SavdoGo'da domen ro'yxatdan o'tkaziladi (yoki ulanadi)
2. DNS: domen → server IP (`161.97.134.205`) yoki Vercel/Netlify
3. Nginx'da `server_name` sozlanadi, sertifikat (HTTPS) o'rnatiladi
4. `http://savdoGo.uz` → avtomatik `https://` ga yo'naltiriladi

**Tayyor belgisi:** `https://savdoGo.uz` internetda ochiladi.

### To'lov (Payme / Click) — bosqich oxirida
1. **Ikrom** Payme/Click'da **merchant hisobini** ochadi (korxonasi bilan)
2. Merchant kalitlari (**Payme Merchant ID + Secret Key**) beriladi → `.env` ga yoziladi, **repo'ga emas**
3. Backend'ga webhook qo'shiladi: Payme to'lovni tasdiqlash so'rovini yuboradi → **imzo (signature) tekshiriladi**, soxta so'rov rad etiladi
4. **Summa serverda hisoblanadi** — frontend yuborgan summaga ishonilmaydi
5. Qayta yuborish (replay) to'sig'i: bir xil to'lov 2 marta qabul qilinmaydi
6. **Sinov rejimi** (Payme sandbox) → test kartalar bilan to'liq sinov → keyin **real rejim**
7. Xavfsizlik tekshiruvi: [SECURITY.md](SECURITY.md) bo'lim 5

**Tayyor belgisi:** sinov to'lovidan pul sayt hisobiga tushadi, buyurtma avtomatik "to'langan" bo'ladi.

---

## 7-bosqich — SEO tayyorlash (qaysi bosqichda? — shu yerda, 5-6 dan keyin, 9-dan oldin)

> **SEO = odamlar Google'da saytni topishi.** Sayt serverga joylanmasdan SEO boshlanmaydi.

**Nima qilinadi:**
- [ ] Har sahifada **title + meta description** (o'zbekcha, kalit so'zlar bilan: "onlayn bozor", "Toshkentda yetkazish")
- [ ] `sitemap.xml` (barcha sahifalar ro'yxati) va `robots.txt`
- [ ] Sarlavhalar tartibi: h1 → h2 → h3
- [ ] Rasmlar: `alt` tavsifi, WebP formati, tez yuklanish (3 soniya qoidasi)
- [ ] Telegram kanal → saytga havola (birinchi trafik manbasi)
- [ ] Google Search Console'ga sayt qo'shiladi, indekslash kuzatiladi
- [ ] Kalit so'zlar ro'yxati (InBazar: kiyim, poyabzal, Toshkent, filiallar...)

**Tayyor belgisi:** Google'da "Ebazar" va xizmat so'zlari bilan sayt ko'rinadi.

---

## 8-bosqich — Xavfsizlik audit + yakuniy sinov (MuhammadAli)

**Nima qilinadi:**
- [ ] [SECURITY.md](SECURITY.md) checklari to'liq o'tiladi (.env, JWT, bcrypt, rate-limit, webhook imzosi)
- [ ] Arzon telefon + sekin internetda sinov
- [ ] Xaridor yordamsiz buyurtma bera oladi → **tayyor**

**Tayyor belgisi:** jurnalda qizil (Critical/High) topilma yo'q.

---

## 9-bosqich — ISHGA TUSHIRISH (odamlar ishlatadi) 🎉

**Nima qilinadi:**
- [ ] InBazar katalogi yuklanadi (10 filial, real tovarlar, rasmlar)
- [ ] Real to'lov yoqiladi (6-bosqichdan keyin)
- [ ] Mijozga (InBazar rahbariga) demo ko'rsatiladi → rozilik
- [ ] Telegram kanalda e'lon: "Sayt ochildi!"
- [ ] Monitoring: server holati, xato loglari, backup (kunlik baza nusxasi)

**Tayyor belgisi:** xaridor saytdan haqiqiy buyurtma beradi, sotuvchi ko'rib statusni o'zgartiradi.

---

## 9A — 3D do'kon (ASOSIY GOYA, Ibrohim) 🕹

> 3D — loihaning asosiy g'oyasi, lekin **katalogdan keyin** quriladi, chunki katalog = daromad. Ikkalasi **bir xil bazadan** ishlaydi.

**Nima qilinadi:**
- [ ] Bitta polkali sinov zali (Three.js) — avval telefonda tezligi sinovdan o'tadi
- [ ] Zal, polkalar, tovar tanlash, kartochka (rasm, narx, o'lcham, qoldiq)
- [ ] 3D'dagi **har bir harakat** oddiy katalogda ham bor (savat, buyurtma — bitta API)
- [ ] Xaridor 3D'ni xohlamasa → oddiy katalogdan **shu narsani** xarid qilaveradi
- [ ] Arzon telefon + sekin internetda **qotmasligi** shart (3-haftada emas, boshidan sinov)

**Tayyor belgisi:** telefonda 3D zalda yurib, tovar tanlab, buyurtma berish mumkin — va xuddi shu narsa oddiy katalogda ham ishlaydi.

---

## 10-bosqich — Keyingi qo'shimchalar (launch'dan keyin, navbatma-navbat)

| # | Ish | Kim |
|---|---|---|
| 1 | Telegram bot: yangi buyurtma → kanalga xabar | AI + Ikrom |
| 2 | SMS bildirishnoma (Eskiz.uz) | AI + Ikrom |
| 3 | Filiallar bo'yicha stok, kuryer statuslari | Abdulloh + AI |
| 4 | Mobil ilova (Flutter) — alohida sprint | MuhammadAli qaror qiladi |

---

## Tez ko'rish: qaysi bosqichda nima

| Bosqich | Nima bitadi | Ega |
|---|---|---|
| 0 | Tayyorlash, rollar, hujjatlar | Hamma |
| 1 | Baza + auth | Abdulloh + AI |
| 2 | API | AI |
| 3 | **Oddiy katalog** (daromad kafolati) | Mirzoxid, Abdulloh |
| 4 | Birlashtirish, PR merge | MuhammadAli |
| 5 | Deploy + HTTPS | Ikrom + AI |
| 6 | **Domen (SavdoGo) + To'lov (Payme/Click)** | **Ikrom** (qaror: MuhammadAli) |
| 7 | **SEO** | MuhammadAli + Ikrom |
| 8 | Xavfsizlik audit | MuhammadAli |
| 9 | **Launch — odamlar ishlaydi** | Hamma |
| 9A | **3D do'kon (asosiy goya)** | Ibrohim |
| 10 | Bot, SMS, filiallar, mobil | Navbatma-navbat |

**Asosiy ssenariy (hamma bosqich bitgandan keyin):**
`Ro'yxatdan o'tish → mahsulotni ko'rish → savatga → buyurtma → to'lov → sotuvchi statusni o'zgartiradi`
