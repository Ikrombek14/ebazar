# ROLLAR — kim nima qiladi (yangilangan: 29.12.2026)

> **Yangi qo'shilsangiz:** shu faylni o'qing → o'z ismingizni toping → `git checkout -b <branch>` → vazifangizni boshlang.
> **Qarorlar: MuhammadAli qabul qiladi.** Boshqalar taklif beradi, yakuniy qaror MuhammadAli'niki.
> Batafsil reja → [BOSQICHLAR.md](BOSQICHLAR.md) · AI uchun qoidalar → [AGENTS.md](AGENTS.md) · Xavfsizlik → [SECURITY.md](SECURITY.md)

---

## Jamoa (5 kishi + AI)

| Kim | GitHub | Rol | Branch | Nima qiladi |
|---|---|---|---|---|
| **MuhammadAli** | @mxamidullaev858-art | **Boshliq: barcha qarorlar** + Dokumentatsiya + Security | `docs/hujjatlar` | Loyiha yo'nalishi, qarorlar, hujjatlar, xavfsizlik audit |
| **AI (opencode)** | — | Texnik rahbar | barcha kod | Arxitektura, baza, API, server kodi, kodni birlashtirish |
| **Ibrohim** | @iboshchik | **3D do'kon** (asosiy goya) | `feature/3d-store` | Three.js zal, polkalar, tovar tanlash, mobilda tezlik |
| **Abdulloh** | @abdujaliliy | Admin panel + baza | `feature/admin` | Excel'dan tovar yuklash, rasmlar, polka, buyurtmalar, Prisma |
| **Mirzoxid** | @mirzoxid89 | Xarid oynalari + dizayn | `feature/katalog` | Katalog, qidiruv, savat, buyurtma, ranglar/logo |
| **Ikrom** | @Ikrombek14 | Mijoz bilan aloqa, deploy, to'lov, SEO | `main` | InBazar bilan muloqot, serverga joylash, **SavdoGo** domeni, **Payme/Click**, SEO/GEO |

> ⚠️ Eski jamoa (J.S, Doniyor, Muzaffar, Samandar, No Name) loihadan chiqdi — ularning ishlari eski branch'larda qolgan, yangi tuzilmada ishlatilmaydi.
> ⚠️ **Boshqa odamning fayliga tegmang.** Kerak bo'lsa — MuhammadAli'ga yozing.

---

## Loyiha g'oyasi (muhim)

**Ebazar = 3D do'kon + oddiy katalog** — ikkalasi ham bitta bazadan ishlaydi:
- **3D do'kon** — asosiy g'oya: xaridor "o'yinga kirib", zalda yurib tovar tanlaydi
- **Oddiy katalog** — kim 3D ni xohlamasa, oddiy ro'yxatdan ham **shu narsalarni xarid qila oladi**
- Demak: **katalog majburiy** (daromad kafolati), **3D — alohida kirish eshigi** (ayri branch)

---

## Har bir kishi uchun "boshlash"

```bash
git pull origin main
git checkout -b <o'z-branch-ingiz>
```
AI bilan ishlashda unga avval shuni yozing:
> "Avval `AGENTS.md`, `ROADMAP.md` va `docs/API.md` ni o'qi. Men <ism>man, rolim <rol>. Faqat o'zimga tegishli fayllarni o'zgartir."

---

## Birinchi vazifalar

### 👑 MuhammadAli — boshliq (qarorlar + hujjatlar + security)
1. Jamoa yo'nalishini belgilash, muhim qarorlarni qabul qilish
2. [BOSQICHLAR.md](BOSQICHLAR.md) ni nazorat qilish — qaysi bosqichda nimani kim bajaradi
3. [SECURITY.md](SECURITY.md) bo'yicha audit (deploy'dan oldin va keyin)
4. Hujjatlar yangilanishini kuzatish

### 🤖 AI (opencode) — texnik rahbar
1. Arxitektura: baza sxemasi, API shartnomasi, papkalar tuzilishi
2. Server kodi (Express + Prisma): auth, mahsulotlar, buyurtmalar
3. Ibrohim/Mirzoxid/Abdulloh kodini birlashtirish, PR'larni ko'rish
4. Kod sifati va xavfsizlik qoidalariga rioya qilish

### 🕹 Ibrohim — 3D do'kon (asosiy goya)
1. Bitta polkali sinov zali (Three.js) — telefonda tez ishlashi shart
2. Zal, polkalar, tovar tanlash, tovar kartochkasi (rasm, narx, o'lcham, qoldiq)
3. **Har bir 3D harakati oddiy katalogda ham mavjud bo'lishi shart** (fallback)
4. Tezlik sinovi: arzon telefon, sekin internetda qotmasligi

### 🗄 Abdulloh — admin panel + baza
1. Prisma sxemasi (users, categories, products, orders, order_items) + migratsiya + seed
2. Admin panel: **Excel'dan tovar yuklash**, rasm qo'shish, polkaga biriktirish
3. Buyurtmalarni ko'rish/status boshqaruvi
4. Ikkala rol: bosh admin (hammasi) + filial xodimi (faqat o'z filiali)

### 🛍 Mirzoxid — xarid oynalari + dizayn
1. Ranglar, shrift, logo → butun saytga qo'llanadi
2. Katalog (oddiy ro'yxat): qidiruv, kategoriya, saralash
3. Savat → checkout (ism, telefon, manzil) → "Buyurtma qabul qilindi"
4. "Mening buyurtmalarim" sahifasi

### 🚀 Ikrom — deploy + to'lov + mijoz
1. InBazar bilan aloqa: talablar, tovar ro'yxati, filiallar, demo ko'rsatish
2. Serverga joylash (server tayyor: Nginx + pm2), HTTPS
3. **SavdoGo** domenini ulash (DNS)
4. **Payme/Click** merchant sozlamalari (oxirida, MuhammadAli tasdiqlagan holda)
5. SEO/GEO yordami

---

## Ish qoidalari (qisqa)

1. `main`ga to'g'ridan push **yo'q** — faqat PR
2. Ish boshida: `git pull origin main`
3. Commit: `feat: ...` / `fix: ...` / `docs: ...`
4. `.env` hech qachon commit qilinmaydi
5. API o'zgarsa — avval MuhammadAli'ga yozing, keyin [API.md](API.md) ni yangilang
6. **Muhim qaror** → MuhammadAli tasdiqlaydi (AI emas, Ikrom emas)
7. Har kuni qisqa hisobot: **nima bitdi / nima to'xtab turibdi**
