# AI yordamchi uchun qoidalar (Claude, Cursor, Copilot, Codex...)

Bu Ebazar: **5 kishilik jamoa** (MuhammadAli = boshliq, qarorlar; AI = texnik rahbar) onlayn bozor. **G'oya: 3D do'kon + oddiy katalog** (bitta baza). Har bir odamning o'z roli va fayllari bor. Amaliy rollar → `docs/ROLLAR.md`, reja → `docs/BOSQICHLAR.md`.

## Ishni boshlashdan oldin
1. `ROADMAP.md` ni o'qi: foydalanuvchining roli, branch'i va **tegishli fayllari** shu yerda.
2. `docs/API.md` ni o'qi: bu frontend va backend o'rtasidagi qat'iy shartnoma.
3. Backend bilan ishlasang, `docs/DATABASE.md` ni ham o'qi.

## Qat'iy qoidalar
- Faqat foydalanuvchining roliga tegishli fayllarni o'zgartir. Boshqa fayl kerak bo'lsa, to'xta va foydalanuvchiga ayt.
- `docs/API.md` dagi so'rov va javob formatidan chetga chiqma: maydon nomlari, turlari, status kodlari aynan shunday bo'lsin.
- Xato javobi doim `{ "error": "..." }`.
- Yangi kutubxona qo'shishdan oldin foydalanuvchidan so'ra.
- `.env` faylini o'qima va commit qilma. Sirlar kodga yozilmaydi.
- `main` branch'ga commit qilma.

## Texnologiyalar
- `frontend/`: Next.js (App Router, TypeScript, `src/`), Tailwind, shadcn/ui. API chaqiruvlari faqat `src/lib/api.ts` orqali.
- `backend/`: Node.js + Express 5, ES modules (`import`), PostgreSQL + Prisma. Prisma client faqat `src/db.js` dan import qilinadi.
- Interfeys tili: o'zbekcha (lotin).
