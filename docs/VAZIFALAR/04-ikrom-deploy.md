# 04 — Ikrom: deploy, SavdoGo, Payme/Click, SEO, InBazar demo

- Kim: Ikrom (@Ikrombek14)
- Branch: `main` (deploy konfiguratsiyasi va server sozlamalari). Kod o'zgarishi bo'lsa PR orqali, `main` ga to'g'ridan push qilma.
- Maqsad: Ebazar internetda HTTPS bilan ochiladi, SavdoGo domeni ulangan, to'lov sinov rejimda xavfsiz ishlaydi, InBazar'ga demo ko'rsatiladi.

## Sening fayllaring / masofang
- Server sozlamalari (`/etc/nginx/...`, `pm2` konfiguratsiyasi, `.env` production serverda — repoga emas).
- Repo ichida deploy uchun kerak bo'lgan fayllarni faqat MuhammadAli bilan kelishib o'zgartir (`docs/DEPLOY.md` yangilash mumkin).
- Backend webhook kodi backend scope'iga kiradi — alohida branch ochib PR yubor, MuhammadAli tasdiqlaydi.

## Tegma
- `frontend/src/app/(shop)/**`, `frontend/src/app/seller/**`, `frontend/src/app/3d/**` ga tegma.
- Sirlar (Payme/Click kaliti, JWT secret, DATABASE_URL paroli) ni hech qachon repo'ga yoki chatga ochiq tashlama.
- Hech qachon `taskkill /IM node.exe` yoki `Stop-Process -Name node` ishlatma (MCP serverlar o'chadi).

## Nima qilish kerak
1. Server `161.97.134.205`: Nginx + pm2 ulab chiqish, backend port (`4000`) ni tashqariga to'g'ridan qo'yma, Nginx orqali proxy qil. Frontend (3000) ham Nginx orqali.
2. HTTPS: Let's Encrypt (`certbot`) bilan sertifikat, HTTP dan HTTPS ga avtomatik redirect (301/302).
3. SavdoGo domeni: DNS A yozuvini `161.97.134.205` ga ulash, Nginx `server_name` ga qo'shish, MuhammadAli tasdiqlashi bilan yakuniy domenni tanlash.
4. Payme / Click merchant: oxirida, MuhammadAli tasdiqlagach. Kalitlar faqat serverdagi `.env` ga. Webhook:
   - Imzo/auth tekshiruvi (Payme: `Authorization: Basic ...` constant-time taqqoslash; Click: MD5 imzo tekshirish).
   - Summa serverda buyurtma qoldiqlaridan hisoblanadi (frontend summasiga ishonma).
   - Replay to'sig'i: har bir `transaction_id` / tranzaksiya PK/unique indeks bilan 1 marta yoziladi; takroriy so'rovda "allaqachon qabul qilingan" javobi qaytariladi, ikkinchi marta pul/status ishlamaydi.
   - Avval Payme sandbox (sinov rejimi), keyin MuhammadAli tasdig'i bilan real rejim.
5. SEO: har sahifada `title` + `meta description` (o'zbekcha, `UI-MATNLA.md` dan), `sitemap.xml`, `robots.txt`, h1→h2→h3, rasm `alt`, WebP, 3 soniya tezlik, Google Search Console.
6. InBazar demo: mijozga (InBazar rahbariga) katalog → savat → buyurtma oqimini ko'rsatish, rozilik olish. Filiallar va tovar ro'yxatini `@Adres_inbazar` / `@inbazaruz` dan yig'ish (fayl kerak bo'lsa MuhammadAli'dan so'ra).

## Tayyor shablon 1 — `.env` namunasi (sirsiz, `.env.example` ko'rinishida)
Buni `.env.example` sifatida foydalan, haqiqiy qiymatlarni serverdagi `.env` ga yoz, `.env` ni git'ga commit qilma.

```env
# Backend
PORT=4000
NODE_ENV=production
DATABASE_URL=postgresql://USER:PASSWORD@HOST:5432/DBNAME
JWT_SECRET=REPLACE_WITH_LONG_RANDOM_SECRET

# Frontend (NEXT_PUBLIC_ ga sir qo'yma!)
NEXT_PUBLIC_API_URL=https://api.savdogo.uz/api

# Payme (faqat serverda)
PAYME_MERCHANT_ID=
PAYME_SECRET_KEY=
PAYME_TEST_MODE=1

# Click (faqat serverda)
CLICK_SERVICE_ID=
CLICK_MERCHANT_ID=
CLICK_SECRET_KEY=
```

## Tayyor shablon 2 — Nginx server bloki
Buni `/etc/nginx/sites-available/ebazar` ga qo'yib, `sudo ln -s /etc/nginx/sites-available/ebazar /etc/nginx/sites-enabled/ebazar` va `sudo nginx -t && sudo systemctl reload nginx` bilan tekshir. HTTPS qismi `certbot --nginx` dan keyin avtomatik to'ldiriladi.

```nginx
# HTTP -> HTTPS redirect
server {
    listen 80;
    listen [::]:80;
    server_name savdogo.uz www.savdogo.uz api.savdogo.uz;

    location /.well-known/acme-challenge/ {
        root /var/www/html;
    }

    location / {
        return 301 https://$host$request_uri;
    }
}

# Frontend (Next.js pm2 da 127.0.0.1:3000)
server {
    listen 443 ssl http2;
    listen [::]:443 ssl http2;
    server_name savdogo.uz www.savdogo.uz;

    ssl_certificate     /etc/letsencrypt/live/savdogo.uz/fullchain.pem;
    ssl_certificate_key /etc/letsencrypt/live/savdogo.uz/privkey.pem;

    client_max_body_size 5M;

    location / {
        proxy_pass http://127.0.0.1:3000;
        proxy_http_version 1.1;
        proxy_set_header Upgrade $http_upgrade;
        proxy_set_header Connection "upgrade";
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto $scheme;
        proxy_cache_bypass $http_upgrade;
    }
}

# API (Express pm2 da 127.0.0.1:4000)
server {
    listen 443 ssl http2;
    listen [::]:443 ssl http2;
    server_name api.savdogo.uz;

    ssl_certificate     /etc/letsencrypt/live/api.savdogo.uz/fullchain.pem;
    ssl_certificate_key /etc/letsencrypt/live/api.savdogo.uz/privkey.pem;

    client_max_body_size 5M;

    location / {
        proxy_pass http://127.0.0.1:4000;
        proxy_http_version 1.1;
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto $scheme;
    }
}
```

pm2 misol (serverda bir marta):
```bash
pm2 start npm --name ebazar-api --cwd /path/to/backend -- run start
pm2 start npm --name ebazar-web --cwd /path/to/frontend -- run start -- -p 3000
pm2 save
pm2 startup
```

## Tayyor shablon 3 — Payme webhook imzo tekshirish skeleti
Express 5 route (`POST /api/payments/payme/webhook`). Payme to'lov summasi **tiyin**da yuboradi (`amount * 100`), bizning narx so'mda — taqqoslashda e'tibor ber.

```js
// backend/src/routes/payme.js (skelet — PR bilan o'qiladi va tekshiriladi)
import express from "express";
import crypto from "node:crypto";
import prisma from "../db.js"; // faqat src/db.js dan import

const router = express.Router();

// Payme JSON-RPC uchun Authorization: Basic base64("Paycom:" + PAYME_SECRET_KEY)
function isValidPaymeAuth(authHeader = "") {
  const expected = "Basic " + Buffer.from(`Paycom:${process.env.PAYME_SECRET_KEY || ""}`).toString("base64");
  const a = Buffer.from(String(authHeader));
  const b = Buffer.from(expected);
  if (a.length !== b.length) return false;
  return crypto.timingSafeEqual(a, b);
}

// JSON body parse qilingan bo'lishi kerak
router.post("/payments/payme/webhook", async (req, res) => {
  if (!isValidPaymeAuth(req.headers.authorization)) {
    return res.status(401).json({ error: "Ruxsat yo'q" });
  }

  const { method, params, id } = req.body || {};
  const reply = (result) => res.json({ jsonrpc: "2.0", id, result });

  if (method === "CheckPerformTransaction") {
    const orderId = Number(params?.account?.order_id);
    const order = await prisma.order.findUnique({ where: { id: orderId } });
    if (!order) {
      return reply({ allow: false, error: { code: -31050, message: "Buyurtma topilmadi" } });
    }

    // Summa serverda: bazadagi total (so'm) * 100 tiyin bilan taqqoslanadi.
    // req.body.params.amount ni hech qanday hisoblashda yakka manba qilma — faqat solishtirgich.
    const expectedTiyin = order.total * 100;
    if (Number(params.amount) !== expectedTiyin) {
      return reply({ allow: false, error: { code: -31001, message: "Summa noto'g'ri" } });
    }

    // Replay to'sig'i: DB da transaction.id ustida UNIQUE constraint bo'lishi shart.
    // Shu transaction.id avval perform qilingan bo'lsa, qayta qabul qilma.
    return reply({ allow: true });
  }

  if (method === "PerformTransaction") {
    // 1) prisma transaction ichida:
    //    - Payment.journal yoki orderPayments jadvalida transactionId bo'yicha qidirish (unique!)
    //    - Agar mavjud va status "paid" bo'lsa -> avvalgi holatni qaytar (idempotent)
    //    - Yo'q bo'lsa -> yangi yozuv yarat (P2002 unique conflict kelsa -> "allaqachon bajarilgan")
    //    - Order statusini serverda yangilash
    return reply({ transaction: params.id, state: 2 });
  }

  return res.json({
    jsonrpc: "2.0",
    id,
    error: { code: -32601, message: "Method not found" },
  });
});

export default router;
```

Replay to'sig'i uchun baza qoidasi (Abdulloh/AI bilan kelish):
- `Payment` jadvali (yoki alohida `transactions`): `id` (PK), `transactionId` (UNIQUE), `orderId` (UNIQUE — bir buyurtmaga ikki marta to'lov tushmasin), `amount`, `provider`, `createdAt`.
- `PerformTransaction` ni `prisma.$transaction(...)` ichida bajar: shunda bir vaqtda kelgan ikki so'rov ham ikki marta yozilmaydi.
- Click uchun xuddi shu mantiq: imzo MD5 tekshiriladi, summa serverdan olinadi, `click_trans_id` unique.

## Tayyor shablon 4 — SEO checklist
- [ ] Root layoutda `metadata`: `title: "Ebazar — onlayn bozor: mahsulotlar va buyurtmalar"` va `description` (`UI-MATNLA.md` 1-bo'lim).
- [ ] Mahsulot sahifalarida dinamik `generateMetadata` (nom + narx tavsifi).
- [ ] `app/sitemap.ts`: `/`, barcha kategoriya va faol mahsulot URL'lari (`https://savdogo.uz/...`).
- [ ] `app/robots.ts`: `userAgent: "*", allow: "/"`, admin/seller sahifalari `disallow`, `sitemap` URL ko'rsatilgan.
- [ ] Har sahifada bitta `h1`, to'g'ri `h2` tartibi, rasmlarda o'zbekcha `alt`.
- [ ] OpenGraph rasm va `og:title`/`og:description` (Telegram'dan ulashilganda chiroyli ko'rinish).
- [ ] Google Search Console qo'shilgan, `sitemap.xml` yuborilgan.
- [ ] Mobil 3 soniyada ochiladi (NFR-5).

## AI agentiga copy-paste prompt
```text
Avval AGENTS.md, ROADMAP.md, docs/BOSQICHLAR.md (5-7 bo'lim), docs/SECURITY.md, docs/UI-MATNLA.md va docs/VAZIFALAR/04-ikrom-deploy.md ni o'qi.
Men Ikromman, rol: deploy + SavdoGo domen + Payme/Click + SEO + InBazar demo. Branch: main (kod o'zgarishlari uchun alohida branch va PR).
Server: 161.97.134.205 (Nginx + pm2). Boshqa sheriklarning kod fayllariga tegma.
To'lov va domen qoidalarida barcha yakuniy qarorlar MuhammadAli'niki. .env ni commit qilma, sirni kodga yozma. Hech qachon taskkill /IM node.exe yoki Stop-Process -Name node ishlatma.
Vazifam: 04-ikrom-deploy.md dagi Nginx server bloklari, HTTPS redirect, .env.example va Payme webhook skeletini tekshirib tayyorlashga yordam ber, SEO checklist bo'yicha kamchiliklarni top va aniq ko'rsat.
```

## Qabul mezoni
- `https://` bilan sayt ochiladi, HTTP avtomatik HTTPS ga o'tadi, sertifikat muddati to'g'ri.
- SavdoGo domeni (MuhammadAli tanlagan aniq domen) serverga ulanadi, API ham HTTPS orqali ishlaydi.
- `.env` repo'ga tushmagan, sirlar faqat serverda.
- Payme webhook: noto'g'ri imzo rad etiladi (401/xato), noto'g'ri summa rad etiladi, takroriy so'rov (replay) pul yoki statusni ikki marta o'zgartirmaydi. Sinov rejimda muvaffaqiyatli to'lov o'tadi.
- SEO: title, meta description, sitemap.xml, robots.txt mavjud va sahifalarda ishlaydi.
- InBazar rahbariga demo ko'rsatilgan va qayd etilgan.
