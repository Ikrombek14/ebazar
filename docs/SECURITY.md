# SECURITY — Ebazar xavfsizlik qoidalari va tekshiruv ro'yxati

> **Egasi: MuhammadAli (@mxamidullaev858-art)** — cybersecurity
> Har bir deploy'dan keyin va PR merge'dan oldin shu ro'yxatdan o'ting.
> Topilma → **GitHub Issue** ochadi (label: `security`), egasini belgilaydi.

---

## 1. Doimiy qoidalar (hamma uchun)

| # | Qoida |
|---|---|
| S1 | `.env` hech qachon commit qilinmaydi — `.gitignore` da borligini tekshiring |
| S2 | Sirlar (`DATABASE_URL`, JWT secret, API kalitlari) — faqat .env yoki GitHub Secrets'da |
| S3 | Parol `bcryptjs` bilan hashlanadi — hech qachon ochiq matn saqlanmaydi |
| S4 | `main`ga faqat PR orqali kiradi (Ikrom review qiladi) |
| S5 | Xato xabari hech qachon server ichki ma'lumotini (stack, SQL, URL) ko'rsatmaydi |
| S6 | Yangi kutubxona qo'shishdan oldin — guruhda so'rang (supply-chain xavfi) |

---

## 2. Backend tekshiruvi (Abdulloh / Muzaffar / Samandar + MuhammadAli)

- [ ] `requireAuth` — barcha `🔒` endpointlarda ishlaydi ([API.md](API.md))
- [ ] `requireSeller` — sotuvchi endpointlarida: **o'z mahsulotini o'zgartirish** tekshiriladi (`sellerId` solishtiriladi — IDOR yo'q)
- [ ] JWT: muddati cheklangan (masalan 7 kun), `secret` `.env` da
- [ ] Kirish ma'lumotlari **validatsiya** qilinadi (telefon formati, narx > 0, miqdor > 0)
- [ ] Prisma **parametrlangan so'rov** — SQL-injection yo'q (qo'lda SQL yozilmaydi)
- [ ] Xato javobi doim `{ "error": "..." }` — ichki ma'lumot sizmaydi
- [ ] Rate-limit: `POST /auth/*` va `POST /orders` (masalan 10 daqiqada 10 ta) — brute-force to'sig'i

## 3. Frontend tekshiruvi (Ibrohim / Doniyor + MuhammadAli)

- [ ] Token `localStorage` da saqlansa ham, xavfsizlik uchun `httpOnly` cookie ga o'tkazish — keyingi bosqich
- [ ] `dangerouslySetInnerHTML` **ishlatilmaydi** (XSS)
- [ ] Foydalanuvchi kiritgan matn (ism, manzil, izoh) ekranda oddiy matn sifatida chiqadi
- [ ] Rasm yuklashda: ruxsat etilgan format (jpg/png/webp) + hajm chegarasi (5 MB)
- [ ] Telefon raqam `+998...` formatida validatsiya qilinadi

## 4. Deploy / server tekshiruvi (J.S + MuhammadAli)

- [ ] HTTPS (Let's Encrypt / Vercel avtomatik) — HTTP avtomatik 302
- [ ] `DATABASE_URL` — faqat production DB'ga, lokal emas
- [ ] PostgreSQL foydalanuvchisi — maximum ruxsatlar (admin emas)
- [ ] `.env` production'da alohida; GitHub Secrets'da saqlanadi
- [ ] Serverda `161.97.134.205` — SSH faqat kalit bilan (parol auth o'chirilgan ✅), fail2ban yoqilgan ✅
- [ ] Xato loglari (Sentry yoki console) — ma'lumot oshmaydi

## 5. To'lov (Payme/Click) — Ikrom sozlaganda

- [ ] Merchant kalitlari `.env` da, repo'da emas
- [ ] Webhook **imzo** tekshiriladi (Payme/Click signature) — soxta so'rov rad etiladi
- [ ] To'lov summasi **serverda** hisoblanadi (frontend yuborgan summaga ishonilmaydi)
- [ ] Qayta ishlab chiqarish (replay) to'sig'i: bir xil tranzaksiya 2 marta qabul qilinmaydi

## 6. Xavfsizlik qisqarishi (tez audIT — 10 daqiqa)

```bash
# 1. .env repo'ga tushganmi?
git log --all --full-history -- .env

# 2. Sirlar ochiq kodda turibdimi? (JWT secret, parol, kalit)
grep -rniE "(password|secret|api_?key|token)\s*[:=]\s*['\"][^'\"]{8,}" backend/src --include=*.js

# 3. .gitignore to'g'ri ishlayaptimi?
git check-ignore backend/.env && echo OK
```

---

## 7. Topilmalar jurnali

| Sana | Topilma | Daraja | Holat | Kim tuzadi |
|---|---|---|---|---|
| — | — | — | — | — |

*Darajalar: 🔴 Critical (darhol) · 🟠 High · 🟡 Medium · 🟢 Low*
