# 🛒 Ebazar — Roadmap

> ⚠️ **29.12.2026: LOYIHA O'ZGARDI.** Jamoa **5 kishi + AI**: MuhammadAli (boshliq — barcha qarorlar), AI (texnik rahbar), Ibrohim (3D do'kon), Abdulloh (admin+baza), Mirzoxid (katalog+dizayn), Ikrom (deploy, SavdoGo, Payme/Click, SEO). Eski jamoa (J.S, Doniyor, Muzaffar, Samandar, QA) chiqdi. **G'oya:** 3D do'kon + oddiy katalog (bitta baza). **Yangi manba:** [docs/BOSQICHLAR.md](docs/BOSQICHLAR.md) va [docs/ROLLAR.md](docs/ROLLAR.md). Quyidagi matn tarixiy (bitta kunlik sprint rejasi) — amaliy qoidalar shu ikki faylda.

> **Clone qilgan har bir kishi shu faylni boshidan oxirigacha o'qiydi.** Keyin faqat o'z bo'limidagi vazifalarni tartib bilan bajaradi.
> Kun oxiridagi maqsad: xaridor mahsulotni ko'radi, savatga soladi va buyurtma beradi. Sotuvchi mahsulot qo'shadi va buyurtmani ko'radi. Sayt internetda ochiladi.

**Stack:** Next.js (frontend, `frontend/`) · Node.js + Express (backend, `backend/`) · PostgreSQL + Prisma · Tailwind + shadcn/ui

---

## 0. Hamma uchun: birinchi 15 daqiqa

```bash
git clone https://github.com/Ikrombek14/ebazar.git
cd ebazar

# backend
cd backend
cp .env.example .env
npm install
npm run dev            # http://localhost:4000/api/health  ->  {"ok":true}

# frontend (yangi terminalda)
cd frontend
cp .env.example .env.local
npm install
npm run dev            # http://localhost:3000
```

Har kimning branch'i **tayyor ochilgan** (nomi pastdagi jadvalda). Shunga o'ting:
```bash
git checkout <sizning-branch>        # masalan: git checkout feature/front-katalog
```

Ishlagan sari faqat **o'z branch'ingizga** push qiling:
```bash
git add .
git commit -m "feat: savat sahifasi"
git push                             # o'z branch'ingizga ketadi
```

Vazifa tayyor bo'lsa, GitHub'da **Pull Request** oching: `o'z branch'ingiz → main`. Ikrom ko'rib, `main`ga yig'adi.

AI bilan ishlashdan oldin unga shuni yozing:
> "Avval `AGENTS.md`, `ROADMAP.md` va `docs/API.md` ni o'qi. Men <ism>man, rolim <rol>. Faqat o'zimga tegishli fayllarni o'zgartir."

---

## 1. Kim nima qiladi

| Kim | GitHub | Rol | Branch | Tegishli fayllar |
|---|---|---|---|---|
| **Ikrom** | @Ikrombek14 | Team Lead | `main` | PR review, merge |
| **J.S** | @sattorovj756-create | DevOps / Deploy | `feature/devops` | `.github/workflows/`, deploy sozlamalari |
| **Mirzoxid** | @mirzoxid89 | UI/UX dizayner | `design/ui` | `docs/design/`, `frontend/public/` |
| **Ibrohim** | @iboshchik | Frontend: xaridor qismi | `feature/front-katalog` | `frontend/src/app/(shop)/`, `frontend/src/components/shop/`, `frontend/src/lib/cart.ts` |
| **Doniyor** | @sagdullayevdoniyor20-lgtm | Frontend: kirish + sotuvchi panel | `feature/front-seller` | `frontend/src/app/(auth)/`, `frontend/src/app/seller/`, `frontend/src/app/orders/`, `frontend/src/lib/auth.ts` |
| **Abdulloh** | @abdujaliliy | Backend: baza + auth | `feature/db-auth` | `backend/prisma/`, `backend/src/routes/auth.js`, `backend/src/middleware/`, `backend/src/db.js` |
| **Muzaffar** | @mabbosov12-hub | Backend: mahsulotlar | `feature/products-api` | `backend/src/routes/products.js`, `backend/src/routes/categories.js` |
| **Samandar** | @samandarraxmatov725-hub | Backend: buyurtmalar | `feature/orders-api` | `backend/src/routes/orders.js`, `backend/src/telegram.js` |
| **MuhammadAli** | @mxamidullaev858-art | Dokumentatsiya | `docs/hujjatlar` | `README.md`, `docs/` |
| **No Name** | @muhammadfotih975-del | QA (test) | `qa/test` | `docs/TEST.md`, GitHub Issues |

> ⚠️ Boshqa odamning fayliga tegmang. Kerak bo'lsa, guruhda o'sha odamga yozing.
> Umumiy fayllarni (`frontend/src/lib/api.ts`, `docs/API.md`, `package.json`) faqat kelishib o'zgartiring.

---

## 2. Kun jadvali va nazorat nuqtalari

| Vaqt | Nima bo'lishi kerak | Kim tekshiradi |
|---|---|---|
| 09:30 | Hamma clone qilgan, ikkala server ishlayapti | Ikrom |
| **10:30** | ✅ Baza jadvallari tayyor (Abdulloh), ✅ ranglar va shrift tanlangan (Mirzoxid) | Ikrom |
| 11:30 | ✅ 5 ta ekran dizayni tayyor (Mirzoxid), ✅ test ssenariy yozilgan (QA) | Ikrom |
| **13:00** | 🔀 **1-merge:** backend endpointlar ishlaydi, frontend sahifalari soxta ma'lumot bilan ochiladi. J.S birinchi deploy qiladi | Ikrom + J.S |
| 14:00–16:30 | Frontend haqiqiy API'ga ulanadi | QA |
| **17:00** | 🔀 **2-merge** + to'liq test | QA |
| 17:30 | 🚀 Yakuniy deploy | J.S |
| **18:00** | 🎉 Demo | Ikrom |

**Asosiy ssenariy** (shu ishlasa, kun muvaffaqiyatli o'tgan hisoblanadi):
ro'yxatdan o'tish → mahsulotni ko'rish → savatga qo'shish → buyurtma berish → sotuvchi buyurtmani ko'radi va statusni o'zgartiradi.

---

## 3. Har bir kishining vazifalari (tartib bilan)

### 👑 Ikrom — Team Lead
- [ ] 09:30: hamma clone qilganini va serverlar ishlayotganini tekshiradi
- [ ] 10:30, 11:30 nazorat nuqtalarini tekshiradi
- [ ] 13:00 va 17:00: PR'larni ko'rib `main`ga merge qiladi
- [ ] Kimdir qolib ketsa, vazifani bo'ladi yoki yordamchi beradi
- [ ] 18:00: demoni boshqaradi

### 🚀 J.S — DevOps / Deploy · `feature/devops`
1. [ ] Bazani tayyorlaydi (Neon, Supabase yoki serverdagi Postgres), `DATABASE_URL`ni Abdullohga **shaxsiy xabarda** beradi
2. [ ] Backend uchun hosting (Render, Railway yoki VPS)
3. [ ] Frontend uchun Vercel (`frontend/` papkasi root qilib)
4. [ ] `.github/workflows/ci.yml`: PR ochilganda `npm run build` (frontend) va `npm run lint` tekshiruvi
5. [ ] 13:00: birinchi deploy, havolani guruhga tashlaydi
6. [ ] `docs/DEPLOY.md`: qanday deploy qilinadi (MuhammadAli bilan)
7. [ ] 17:30: yakuniy deploy

### 🎨 Mirzoxid — UI/UX dizayner · `design/ui`
1. [ ] **10:30 gacha:** ranglar, shrift, tugma uslubi. `docs/design/README.md` ga HEX kodlari bilan yozadi
2. [ ] Logo + favicon → `frontend/public/logo.svg`, `frontend/public/favicon.ico`
3. [ ] **11:30 gacha:** 5 ta ekran (Figma yoki Stitch): bosh sahifa, mahsulot sahifasi, savat/checkout, kirish, sotuvchi panel. Havolani `docs/design/README.md` ga qo'yadi
4. [ ] Ibrohim va Doniyorga dizaynni tushuntiradi
5. [ ] Tushdan keyin saytni dizayn bilan solishtiradi, farqlarni Issue qilib ochadi
6. [ ] Telefon ko'rinishini tekshiradi

### 🛍 Ibrohim — Frontend (xaridor qismi) · `feature/front-katalog`
API tayyor bo'lguncha `frontend/src/lib/mock.ts` dagi soxta ma'lumot bilan ishlaydi.
1. [ ] `npx shadcn@latest init` va Mirzoxidning ranglarini `globals.css`ga qo'yadi
2. [ ] `components/shop/Header.tsx` (logo, qidiruv, savat belgisi + soni), `Footer.tsx`
3. [ ] `components/shop/ProductCard.tsx`
4. [ ] Bosh sahifa `app/(shop)/page.tsx`: mahsulotlar ro'yxati + kategoriya filtri + qidiruv
5. [ ] Mahsulot sahifasi `app/(shop)/products/[id]/page.tsx`
6. [ ] `lib/cart.ts`: savat (localStorage): qo'shish, o'chirish, son o'zgartirish
7. [ ] Savat sahifasi `app/(shop)/cart/page.tsx`
8. [ ] Checkout `app/(shop)/checkout/page.tsx`: ism, telefon, manzil → `POST /orders`
9. [ ] "Buyurtma qabul qilindi" sahifasi
10. [ ] 14:00 dan keyin: `mock.ts` o'rniga `lib/api.ts` orqali haqiqiy API

### 🔐 Doniyor — Frontend (kirish + sotuvchi panel) · `feature/front-seller`
1. [ ] `lib/auth.ts`: tokenni saqlash/o'qish, `useUser()`
2. [ ] `app/(auth)/register/page.tsx` va `app/(auth)/login/page.tsx`
3. [ ] `app/orders/page.tsx`: "Mening buyurtmalarim" (`GET /orders/my`)
4. [ ] `app/seller/layout.tsx`: menyu (Mahsulotlar / Buyurtmalar), faqat `seller` kira oladi
5. [ ] `app/seller/products/page.tsx`: jadval + o'chirish
6. [ ] `app/seller/products/new/page.tsx` va `[id]/edit`: forma (rasm bilan)
7. [ ] `app/seller/orders/page.tsx`: buyurtmalar + status tugmalari
8. [ ] 14:00 dan keyin: haqiqiy API'ga ulaydi

### 🗄 Abdulloh — Backend (baza + auth) · `feature/db-auth`
**Hamma sizni kutadi, eng birinchi baza qismini qiling.**
1. [ ] `npm i prisma @prisma/client` → `npx prisma init`
2. [ ] **10:30 gacha:** `docs/DATABASE.md` dagi 5 ta jadvalni `schema.prisma`ga yozadi → migratsiya → **darhol PR** (Muzaffar va Samandar shunga bog'liq)
3. [ ] `src/db.js`: Prisma client'ni eksport qiladi (hamma shuni import qiladi)
4. [ ] `routes/auth.js`: `register`, `login`, `me` (bcryptjs + jsonwebtoken)
5. [ ] `middleware/auth.js`: `requireAuth`, `requireSeller`
6. [ ] `npm run seed`: `docs/DATABASE.md` dagi test ma'lumotlar

### 📦 Muzaffar — Backend (mahsulotlar) · `feature/products-api`
Abdullohning baza PR'i merge bo'lguncha endpointlarni yozib turing.
1. [ ] `GET /categories`
2. [ ] `GET /products` (`?category=` va `?search=`)
3. [ ] `GET /products/:id`
4. [ ] `GET /products/mine`
5. [ ] `POST /products` + rasm yuklash (multer → `backend/uploads/`)
6. [ ] `PUT` va `DELETE /products/:id`: faqat o'z mahsuloti
7. [ ] Har birini Postman/Thunder Client'da sinab ko'radi

### 🧾 Samandar — Backend (buyurtmalar) · `feature/orders-api`
1. [ ] `POST /orders`: narxni bazadan oladi, `total` hisoblaydi, `stock` kamaytiradi
2. [ ] `GET /orders/my`
3. [ ] `GET /orders/seller`
4. [ ] `PATCH /orders/:id/status`
5. [ ] Bonus: `src/telegram.js`, yangi buyurtma tushganda botga xabar

### 📚 MuhammadAli — Dokumentatsiya · `docs/hujjatlar`
1. [ ] `README.md` ni to'ldiradi: loyiha haqida, skrinshotlar, ishga tushirish
2. [ ] `docs/API.md`: backendchilar o'zgartirgan joylarni kuzatib, yangilab boradi
3. [ ] `docs/PROMPTS.md`: har kim ish bergan promptini yuboradi, siz yig'asiz
4. [ ] `docs/QOLLANMA.md`: xaridor va sotuvchi uchun qo'llanma (skrinshotlar bilan)
5. [ ] `docs/DEPLOY.md`: J.S bilan birga
6. [ ] 18:00 dagi demo uchun 5 ta slayd

### 🧪 No Name — QA · `qa/test`
1. [ ] **11:30 gacha:** `docs/TEST.md`: asosiy ssenariy va har bir sahifa uchun tekshiruv ro'yxati
2. [ ] API tayyor bo'lgach, Postman'da `docs/API.md` bo'yicha sinaydi
3. [ ] Har bir deploy'dan keyin saytni sinaydi (telefon + kompyuter)
4. [ ] Har bir bug uchun **GitHub Issue** ochadi (shablon bor), egasini belgilaydi
5. [ ] 17:00: yakuniy to'liq test, natijani guruhga yozadi

---

## 4. Ish qoidalari

1. `main`ga to'g'ridan-to'g'ri push **qilinmaydi**. Faqat PR orqali, Ikrom merge qiladi.
2. Har merge'dan keyin (13:00, 17:00) yangi kodni oling: o'z branch'ingizda `git pull origin main`.
3. Commit xabari: `feat: savat sahifasi`, `fix: login xatosi`, `docs: API yangilandi`.
4. Kichik-kichik commit qiling, har 1–2 soatda push qiling.
5. `.env` faylini **hech qachon** commit qilmang. Parollar faqat shaxsiy xabarda.
6. API formatini o'zgartirmoqchi bo'lsangiz, avval guruhga yozing, keyin `docs/API.md` ni yangilang.
7. Kun davomida 2 marta (12:00 va 16:00) guruhga 3 qator yoziladi: **nima qildim / nima qilyapman / nima to'sib turibdi**.
8. Bonus vazifalarga asosiy ssenariy ishlagandan keyingina o'tiladi.
