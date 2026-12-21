# Deploy: Ebazar serverga chiqarish

## Arxitektura

Hammasi bitta VPS'da (Contabo, Ubuntu/Debian):

```
Brauzer ──> nginx :80 ──┬── /api/*, /uploads/*  ──> Express (backend)  127.0.0.1:4000
                        └── qolgan hammasi      ──> Next.js (frontend) 127.0.0.1:3000
                                                     │
                              PostgreSQL (localhost:5432, baza: ebazar) <─┘ (backend ulanadi)
```

- Jarayonlarni **pm2** boshqaradi: `ebazar-api` va `ebazar-web` (`deploy/ecosystem.config.cjs`).
- Kod serverda `/opt/ebazar` papkasida, har doim `main` branch.
- Domen hozircha yo'q: sayt `http://SERVER_IP` orqali ochiladi.

## Fayllar

| Fayl | Vazifasi |
|---|---|
| `deploy/setup-server.sh` | Serverni birinchi marta sozlash (bir marta) |
| `deploy/deploy.sh` | Har bir relizda: kodni yangilash, build, pm2 reload |
| `deploy/ecosystem.config.cjs` | pm2 ilovalari |
| `deploy/nginx-ebazar.conf` | nginx sayt sozlamasi |
| `.github/workflows/deploy.yml` | `main` ga push bo'lganda avtomatik deploy |

## 1. Serverni birinchi marta sozlash

> Shart: `deploy/` papkasi `main` branch'da bo'lishi kerak (feature/devops PR orqali merge qilingandan keyin).

```bash
ssh root@SERVER_IP

# skriptni yuklab olish
curl -fsSL https://raw.githubusercontent.com/Ikrombek14/ebazar/main/deploy/setup-server.sh -o setup-server.sh

# baza paroli bilan ishga tushirish (faqat harf, raqam, . _ -)
DB_PASSWORD='bu-yerga-kuchli-parol' bash setup-server.sh
```

Skript nima qiladi:
1. `git, nginx, postgresql, curl, ufw`, Node.js 22 va `pm2` o'rnatadi.
2. PostgreSQL'da `ebazar` roli va `ebazar` bazasini yaratadi.
3. Repozitoriyni `/opt/ebazar` ga klonlaydi (bor bo'lsa yangilaydi).
4. `backend/.env` ni yaratadi (faqat yo'q bo'lsa): `DATABASE_URL`, tasodifiy `JWT_SECRET`, `FRONTEND_URL`.
5. `frontend/.env.production` ni yaratadi: `NEXT_PUBLIC_API_URL=/api`, `NEXT_PUBLIC_USE_MOCK=false`.
6. nginx saytini o'rnatadi, `ufw` da faqat SSH va HTTP/HTTPS ni ochadi.
7. `deploy.sh` ni chaqirib birinchi deployni qiladi.

Keyin Telegram sozlamalarini qo'lda qo'shing:

```bash
nano /opt/ebazar/backend/.env   # TELEGRAM_BOT_TOKEN, TELEGRAM_CHAT_ID
pm2 reload ebazar-api --update-env
```

Skriptni qayta ishga tushirish xavfsiz: mavjud `.env` fayllarga tegmaydi.

## 2. GitHub Actions uchun SSH kalit

Serverda deploy uchun alohida kalit yarating:

```bash
ssh-keygen -t ed25519 -f ~/.ssh/github_deploy -N "" -C "github-actions"
cat ~/.ssh/github_deploy.pub >> ~/.ssh/authorized_keys
cat ~/.ssh/github_deploy      # shu yopiq kalitni GitHub'ga qo'yasiz
```

## 3. GitHub secrets

Repozitoriyda: **Settings → Secrets and variables → Actions → New repository secret**

| Secret | Qiymati |
|---|---|
| `SSH_HOST` | Server IP manzili |
| `SSH_USER` | `root` |
| `SSH_KEY` | `~/.ssh/github_deploy` yopiq kalitining to'liq matni (`-----BEGIN ...` dan `-----END ...` gacha) |

Sirlar hech qachon kodga yoki chatga yozilmaydi.

## 4. Avtomatik deploy qanday ishlaydi

1. Kimdir `main` ga push qiladi (yoki PR merge bo'ladi).
2. `.github/workflows/deploy.yml` ishga tushadi va SSH orqali serverga kiradi.
3. Serverda `bash /opt/ebazar/deploy/deploy.sh` bajariladi:
   - `git fetch` + `git reset --hard origin/main`
   - backend: `npm ci --omit=dev`; `backend/prisma/schema.prisma` bo'lsa `prisma generate` va `prisma migrate deploy`
   - frontend: `npm ci` va `npm run build`
   - `pm2 startOrReload` + `pm2 save`
   - `http://127.0.0.1:4000/api/health` tekshiriladi; javob bo'lmasa workflow qizil bo'ladi.
4. Bir vaqtda faqat bitta deploy ishlaydi (`concurrency`).

Qo'lda ishga tushirish: GitHub'da **Actions → Deploy → Run workflow**, yoki serverda `bash /opt/ebazar/deploy/deploy.sh`.

## 5. Loglar va holat

```bash
pm2 status
pm2 logs                  # hammasi
pm2 logs ebazar-api       # faqat backend
pm2 logs ebazar-web       # faqat frontend
tail -f /var/log/nginx/error.log
```

## 6. Orqaga qaytarish (rollback)

Eng to'g'ri yo'l: xato commitni `main` da revert qilish, deploy avtomatik ketadi:

```bash
git revert <commit>
git push origin main
```

Shoshilinch holatda serverda qo'lda:

```bash
cd /opt/ebazar
git log --oneline -10
git reset --hard <yaxshi-commit>
cd backend && npm ci --omit=dev && cd ..
cd frontend && npm ci && npm run build && cd ..
pm2 reload deploy/ecosystem.config.cjs
```

Eslatma: keyingi `main` push yana eng so'nggi kodni qo'yadi. Prisma migratsiyalari avtomatik orqaga qaytmaydi.

## 7. Domen va HTTPS (keyinroq)

1. Domen DNS'ida `A` yozuvini server IP ga yo'naltiring.
2. `/etc/nginx/sites-available/ebazar` da `server_name _;` ni `server_name ebazar.uz www.ebazar.uz;` ga almashtiring (`deploy/nginx-ebazar.conf` ni ham yangilang).
3. Sertifikat:
   ```bash
   apt-get install -y certbot python3-certbot-nginx
   nginx -t && systemctl reload nginx
   certbot --nginx -d ebazar.uz -d www.ebazar.uz
   ```
4. `backend/.env` da `FRONTEND_URL=https://ebazar.uz` qilib, `pm2 reload ebazar-api --update-env`.

## Muhim eslatmalar

- **Nisbiy API manzil:** `NEXT_PUBLIC_API_URL=/api` bilan `frontend/src/lib/api.ts` brauzerda `/api/...` ga so'rov yuboradi, bu nginx orqali ishlaydi. Lekin Next.js server tomonida (Server Component, SSR) `fetch("/api/...")` nisbiy manzil bilan ishlamaydi. Agar frontend server tomonida API chaqirsa, `api.ts` nisbiy URL'ni qabul qiladigan qilib o'zgartirilishi kerak (masalan, server tomonda `http://127.0.0.1:4000/api` ishlatish). Bu frontend jamoasining vazifasi.
- `NEXT_PUBLIC_*` qiymatlar build paytida kodga yoziladi: ularni o'zgartirgandan keyin `deploy.sh` ni qayta ishga tushiring.
- **Prisma:** backend `npm ci --omit=dev` bilan o'rnatiladi, shuning uchun `prisma` va `@prisma/client` `dependencies` ichida bo'lishi kerak (`devDependencies` emas), aks holda `npx prisma` uni har safar yuklab oladi.
- Yuklangan rasmlar `backend/uploads` da saqlanadi; `git reset --hard` ularni o'chirmaydi (git kuzatmaydigan fayllar), lekin vaqti-vaqti bilan zaxira qiling.
- `.sh` fayllar LF qator oxiri bilan bo'lishi kerak; Windows'da tahrirlaganda CRLF ga aylanib qolmasin.
