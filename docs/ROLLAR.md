# ROLLAR — kim nima qiladi (tez qo'llanma)

> **Yangi qo'shilsangiz:** shu faylni o'qing → o'z ismingizni toping → `git checkout -b <branch>` → vazifangizni boshlang.
> Batafsil kunlik jadval → [ROADMAP.md](../ROADMAP.md) · AI uchun qoidalar → [AGENTS.md](../AGENTS.md) · Xavfsizlik → [SECURITY.md](SECURITY.md)

---

## Jamoa (10 kishi)

| Kim | GitHub | Rol | Branch | O'z fayllari |
|---|---|---|---|---|
| **Ikrom** (boshliq) | @Ikrombek14 | Team Lead + **domen/Payme** | `main` | PR review, merge; oxirida **SavdoGo** domeni va **Payme/Click** ni o'zi sozlaydi |
| **J.S** | @sattorovj756-create | DevOps / Deploy | `feature/devops` | `.github/workflows/`, deploy |
| **Mirzoxid** | @mirzoxid89 | UI/UX dizayner | `design/ui` | `docs/design/`, `frontend/public/` |
| **Ibrohim** | @iboshchik | Frontend: **xaridor** qismi | `feature/front-katalog` | `frontend/src/app/(shop)/`, `components/shop/`, `lib/cart.ts` |
| **Doniyor** | @sagdullayevdoniyor20-lgtm | Frontend: **kirish + sotuvchi panel** | `feature/front-seller` | `frontend/src/app/(auth)/`, `app/seller/`, `app/orders/`, `lib/auth.ts` |
| **Abdulloh** | @abdujaliliy | Backend: **baza + auth** | `feature/db-auth` | `backend/prisma/`, `src/routes/auth.js`, `src/middleware/`, `src/db.js` |
| **Muzaffar** | @mabbosov12-hub | Backend: **mahsulotlar** | `feature/products-api` | `src/routes/products.js`, `src/routes/categories.js` |
| **Samandar** | @samandarraxmatov725-hub | Backend: **buyurtmalar** | `feature/orders-api` | `src/routes/orders.js`, `src/telegram.js` |
| **MuhammadAli** | @mxamidullaev858-art | **Dokumentatsiya + Security** | `docs/hujjatlar` | `README.md`, `docs/`, `docs/SECURITY.md` |
| **No Name** | @muhammadfotih975-del | QA (test) | `qa/test` | `docs/TEST.md`, GitHub Issues |

> ⚠️ **Boshqa odamning fayliga tegmang.** Kerak bo'lsa — guruhda yozing.

---

## Har bir kishi uchun "boshlash" qilichlari

```bash
git pull origin main
git checkout -b feature/<sizning-branch>
```
AI bilan ishlashda unga avval shuni yozing:
> "Avval `AGENTS.md`, `ROADMAP.md` va `docs/API.md` ni o'qi. Men <ism>man, rolim <rol>. Faqat o'zimga tegishli fayllarni o'zgartir."

---

## Birinchi vazifalar (kim boshlashi kerak)

### 👑 Ikrom — Team Lead (boshliq)
1. 09:30: hamma clone qilganini tekshirish
2. 10:30 / 11:30 nazorat nuqtalari
3. PR'larni ko'rib `main`ga merge (13:00, 17:00)
4. Oxirida: **SavdoGo** domenini ulash + **Payme/Click** merchant sozlamalari

### 🚀 J.S — DevOps
1. Baza (Neon/Supabase/server Postgres) → `DATABASE_URL`ni **Abdullohga shaxsiy xabar**
2. Backend hosting + frontend Vercel
3. `.github/workflows/ci.yml` (build + lint)

### 🎨 Mirzoxid — UI/UX
1. **10:30 gacha:** ranglar, shrift, tugma uslubi → `docs/design/README.md`
2. Logo + favicon → `frontend/public/`
3. **11:30 gacha:** 5 ta ekran (bosh sahifa, mahsulot, savat/checkout, kirish, sotuvchi panel)

### 🛍 Ibrohim — Frontend (xaridor)
1. shadcn init + ranglar → `globals.css`
2. `Header` + `Footer` + `ProductCard`
3. Bosh sahifa (ro'yxat + filtr + qidiruv) → Mahsulot → Savat → Checkout → "Buyurtma qabul qilindi"
4. 14:00 dan keyin: `mock.ts` → `lib/api.ts` (haqiqiy API)

### 🔐 Doniyor — Frontend (auth + sotuvchi)
1. `lib/auth.ts` (token, `useUser()`)
2. `login` / `register` sahifalari
3. "Mening buyurtmalarim"
4. Sotuvchi paneli: mahsulotlar (jadval, qo'shish, tahrirlash) + buyurtmalar (status tugmalari)

### 🗄 Abdulloh — Backend (baza + auth) · **HAMMANI SIZ KUTASIZ**
1. **10:30 gacha:** `schema.prisma` (5 jadval) → migratsiya → **darhol PR**
2. `src/db.js`, `routes/auth.js` (register/login/me), `middleware/auth.js`
3. `npm run seed`

### 📦 Muzaffar — Backend (mahsulotlar)
1. `GET /categories`, `GET /products` (`?category`, `?search`), `GET /products/:id`
2. `GET /products/mine`, `POST /products` (rasm multer bilan)
3. `PUT` / `DELETE /products/:id` (faqat o'z mahsuloti) → Postman'da sinash

### 🧾 Samandar — Backend (buyurtmalar)
1. `POST /orders` (narx bazadan, stock kamayadi)
2. `GET /orders/my`, `GET /orders/seller`
3. `PATCH /orders/:id/status`
4. Bonus: `src/telegram.js` — yangi buyurtma → botga xabar

### 📚 MuhammadAli — Dokumentatsiya + **Security**
**Dokumentatsiya:**
1. `README.md` ni to'ldirish (skrinshotlar bilan)
2. `docs/API.md` ni kuzatib yangilash
3. `docs/UI-MATNLA.md` — interfeys matnlari (tayyor)
4. `docs/QOLLANMA.md` — xaridor/sotuvchi qo'llanmasi
5. `docs/DEPLOY.md` (J.S bilan), demo slaydlari

**Security (asosiy rolingiz):**
1. `docs/SECURITY.md` ni tuzatish va nazorat qilish
2. Auth kodini tekshirish: JWT muddati, parol hash (bcrypt), `requireAuth`/`requireSeller` hamma joyda ishlayaptimi
3. `.env` hech qachon repo'ga tushmaganini tekshirish (`.gitignore`)
4. Xavfsizlik oynalari: rate-limit, validatsiya, XSS/SQL-injection, fayl yuklash cheklovlari
5. Deploy'dan keyin: HTTPS, xato xabarlari sir ma'lumot oshirmasligi
6. Har bir xavfsizlik topilmasini **GitHub Issue** qilib ochish

### 🧪 No Name — QA
1. **11:30 gacha:** `docs/TEST.md`
2. API tayyor bo'lgach — Postman'da sinash
3. Har bir deploy'dan keyin test (telefon + PC)
4. Har bir bug → **GitHub Issue** (egasini belgilab)
5. 17:00: yakuniy to'liq test

---

## Muhim vaqtlar (nazorat nuqtalari)

| Vaqt | Natija |
|---|---|
| **10:30** | ✅ Baza tayyor (Abdulloh) · ✅ Ranglar tayyor (Mirzoxid) |
| **13:00** | 🔀 1-merge: API ishlaydi, sahifalar ochiladi, birinchi deploy |
| **17:00** | 🔀 2-merge + to'liq test |
| **18:00** | 🎉 Demo |

**Asosiy ssenariy:** ro'yxatdan o'tish → mahsulotni ko'rish → savatga → buyurtma → sotuvchi statusni o'zgartiradi.

---

## Ish qoidalari (qisqa)

1. `main`ga to'g'ridan push **yo'q** — faqat PR
2. Ish boshida: `git pull origin main`
3. Commit: `feat: ...` / `fix: ...` / `docs: ...`
4. `.env` hech qachon commit qilinmaydi
5. API o'zgarsa — avval guruhga yozing, keyin [API.md](API.md) ni yangilang
6. 12:00 va 16:00 da guruhga 3 qator: **nima qildim / nima qilyapman / nima to'sib turibdi**
