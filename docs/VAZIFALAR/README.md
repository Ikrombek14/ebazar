# Vazifalar paketi

Bu papka Ebazar jamoasidagi har bir sherik uchun tayyor ish paketi. Har kim faqat o'z faylini ochadi, o'z branchida ishlaydi va boshqa odamning fayliga tegmaydi.

## Qoidalar
- `main` ga to'g'ridan push yo'q. Avval `git pull origin main`, keyin o'z branchingizda ishlang.
- Faqat "Sening fayllaring" bo'limidagi fayllarni o'zgartiring. Boshqa fayl kerak bo'lsa, MuhammadAli'ga yozing.
- API so'rov/javob formati o'zgarmaydi: manba `docs/API.md`. Xato doim `{ "error": "..." }`.
- `.env` ni commit qilmang. Sirlar (token, kalit, parol) kodga yozilmaydi.
- Yangi kutubxona qo'shishdan oldin MuhammadAli bilan kelishing.
- Interfeys matni o'zbekcha (lotin): `docs/UI-MATNLA.md`.

## Branch xaritasi
| Kim | GitHub | Branch | Paket |
|---|---|---|---|
| Mirzoxid | @mirzoxid89 | `feature/katalog` | [01-mirzoxid-katalog.md](./01-mirzoxid-katalog.md) |
| Abdulloh | @abdujaliliy | `feature/admin` | [02-abdulloh-admin.md](./02-abdulloh-admin.md) |
| Ibrohim | @iboshchik | `feature/3d-store` | [03-ibrohim-3d-store.md](./03-ibrohim-3d-store.md) |
| Ikrom | @Ikrombek14 | `main` (deploy ishlarida alohida PR) | [04-ikrom-deploy.md](./04-ikrom-deploy.md) |

## Muhim hujjatlar
- `docs/API.md` — frontend/backend shartnomasi (asosiy manba).
- `docs/SDD.md` — loyiha spetsifikatsiyasi.
- `docs/BOSQICHLAR.md` — bosqichlar va tayyor belgisi.
- `docs/ROLLAR.md` — kim nima qiladi.
- `docs/ADMIN-PANEL.md` — admin panel tuzilishi.
- `docs/UI-MATNLA.md` — interfeys matnlari.

## Ishni boshlash
```bash
git pull origin main
git checkout <sizning-branch>
```
Keyin o'z paketingizdagi "AI agentiga copy-paste prompt" ni agentingizga bering.
