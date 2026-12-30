# 02 — Abdulloh: admin panel + baza

- Kim: Abdulloh (@abdujaliliy)
- Branch: `feature/admin`
- Maqsad: admin/sotuvchi mahsulot va buyurtmalarni boshqara oladi, tovarlarni Excel orqali tez yuklaydi.

## Sening fayllaring (faqat shular)
- `frontend/src/app/seller/**`
- `backend/prisma/**`
- Kerak bo'lsa backendda faqat admin/baza bilan bog'liq route'lar — avval MuhammadAli bilan kelish (boshqa egalar bor).

## Tegma
- `frontend/src/app/(shop)/**`, `frontend/src/app/3d/**`, `frontend/src/components/3d/**` ga tegma.
- `docs/API.md` dagi maydon nomlari va statuslarni o'zgartirma.
- Prisma sxemasi allaqachon boshlangan: buzma, faqat kelishilgan kengaytirishni migratsiya bilan qil.

## Nima qilish kerak
1. Prisma: `users, categories, products, orders, order_items` sxemasi, migratsiya, seed (1 admin/sotuvchi/xaridor, kategoriyalar, namunaviy mahsulotlar).
2. Admin/seller panel: mahsulotlar ro'yxati, qo'shish/tahrirlash/o'chirish, buyurtmalar ro'yxati va status o'zgartirish.
3. Excel'dan tovar yuklash: `.xlsx` ni o'qish, ustunlarni tekshirish, xatoli qatorlarni ko'rsatish, to'g'ri qatorlarni `POST /products` ga yuborish.
4. Rasm yuklash: `multipart/form-data` (`image` maydoni).
5. Rollar: admin hammasini ko'radi, seller faqat o'z mahsuloti/buyurtmasini boshqaradi (API qoidasi bo'yicha).

## API (docs/API.md)
- `GET /products/mine` — sotuvchining mahsulotlari (auth)
- `POST /products` — multipart: `title, description, price, stock, categoryId, image`
- `PUT /products/:id` — o'z mahsuloti (auth)
- `DELETE /products/:id` — o'z mahsuloti (auth)
- `GET /orders/seller` — sotuvchiga tegishli buyurtmalar (auth)
- `PATCH /orders/:id/status` — `{ "status": "shipping" }`
- `GET /categories` — kategoriya tanlash uchun

## Excel yuklash formati (taklif)
Birinchi qatorda ustunlar bo'lsin:
`title | description | price | stock | categoryId | imageUrl`

- `price` va `stock` butun son.
- `categoryId` mavjud kategoriya id si.
- `imageUrl` ixtiyoriy: bo'lsa keyin rasmni alohida yuklash oqimini kelishamiz.
- Xato qator import qilinmaydi, foydalanuvchiga qator raqami bilan ko'rsatiladi.

## Tayyor shablon (frontend seller import sahifasi)
`xlsx` kutubxonasi kerak bo'ladi — qo'shishdan oldin MuhammadAli'dan so'ra. Quyidagi skeletni `frontend/src/app/seller/products/import/page.tsx` sifatida boshlang:

```tsx
"use client";

import { useState } from "react";
import { api, ApiError } from "@/lib/api";

type Row = {
  title: string;
  description: string;
  price: number;
  stock: number;
  categoryId: number;
};

type RowError = { row: number; message: string };

function parseNumber(value: unknown): number {
  const n = Number(String(value ?? "").trim());
  return Number.isFinite(n) ? n : NaN;
}

export default function ImportProductsPage() {
  const [rows, setRows] = useState<Row[]>([]);
  const [errors, setErrors] = useState<RowError[]>([]);
  const [status, setStatus] = useState("");
  const [loading, setLoading] = useState(false);

  async function handleFile(file: File) {
    setStatus("");
    setErrors([]);
    setRows([]);

    // xlsx o'rnatilgandan keyin:
    // import * as XLSX from "xlsx";
    // const buf = await file.arrayBuffer();
    // const wb = XLSX.read(buf);
    // const sheet = wb.Sheets[wb.SheetNames[0]];
    // const json = XLSX.utils.sheet_to_json<Record<string, unknown>>(sheet, { defval: "" });
    // Hozircha shu joyga parser qo'yiladi.
    const json: Record<string, unknown>[] = [];
    void file;
    void json;

    const nextRows: Row[] = [];
    const nextErrors: RowError[] = [];

    json.forEach((r, index) => {
      const rowNum = index + 2; // 1-qator sarlavha
      const title = String(r.title ?? "").trim();
      const description = String(r.description ?? "").trim();
      const price = parseNumber(r.price);
      const stock = parseNumber(r.stock);
      const categoryId = parseNumber(r.categoryId);

      if (!title) return nextErrors.push({ row: rowNum, message: "title bo'sh" });
      if (!Number.isInteger(price) || price < 0) return nextErrors.push({ row: rowNum, message: "price noto'g'ri" });
      if (!Number.isInteger(stock) || stock < 0) return nextErrors.push({ row: rowNum, message: "stock noto'g'ri" });
      if (!Number.isInteger(categoryId) || categoryId <= 0)
        return nextErrors.push({ row: rowNum, message: "categoryId noto'g'ri" });

      nextRows.push({ title, description, price, stock, categoryId });
    });

    setRows(nextRows);
    setErrors(nextErrors);
    setStatus(json.length === 0 ? "Excel parser ulanmagan (xlsx qo'shilgach ishlaydi)." : `${nextRows.length} ta qator tayyor.`);
  }

  async function uploadRows() {
    setLoading(true);
    setStatus("");
    let ok = 0;
    const fail: RowError[] = [];

    for (let i = 0; i < rows.length; i += 1) {
      const row = rows[i];
      const form = new FormData();
      form.append("title", row.title);
      form.append("description", row.description);
      form.append("price", String(row.price));
      form.append("stock", String(row.stock));
      form.append("categoryId", String(row.categoryId));

      try {
        await api("/products", { method: "POST", body: form });
        ok += 1;
      } catch (e) {
        const msg = e instanceof ApiError ? e.message : "Xatolik yuz berdi";
        fail.push({ row: i + 2, message: msg });
      }
    }

    setErrors((prev) => [...prev, ...fail]);
    setStatus(`${ok} ta mahsulot yuklandi, ${fail.length} ta xato.`);
    setLoading(false);
  }

  return (
    <main className="mx-auto max-w-4xl p-6">
      <h1 className="text-2xl font-semibold">Excel'dan tovar yuklash</h1>
      <p className="mt-2 text-sm text-gray-600">Ustunlar: title, description, price, stock, categoryId.</p>

      <div className="mt-4 flex gap-3">
        <input
          type="file"
          accept=".xlsx,.xls"
          onChange={(e) => {
            const file = e.target.files?.[0];
            if (file) void handleFile(file);
          }}
          className="block text-sm"
        />
        <button
          onClick={() => void uploadRows()}
          disabled={loading || rows.length === 0}
          className="rounded-lg bg-emerald-600 px-4 py-2 text-sm text-white disabled:bg-gray-300"
        >
          {loading ? "Yuklanmoqda..." : "Yuklash"}
        </button>
      </div>

      {status && <p className="mt-4 text-sm text-gray-800">{status}</p>}

      {errors.length > 0 && (
        <div className="mt-4 rounded-lg border border-red-200 bg-red-50 p-4">
          <p className="font-medium text-red-700">Xatolar</p>
          <ul className="mt-2 list-disc pl-5 text-sm text-red-700">
            {errors.map((err, idx) => (
              <li key={`${err.row}-${idx}`}>Qator {err.row}: {err.message}</li>
            ))}
          </ul>
        </div>
      )}
    </main>
  );
}
```

## POST /products chaqiruv namunasi (alohida)
```ts
const form = new FormData();
form.append("title", "Samsung Galaxy A55");
form.append("description", "8/256 GB, qora");
form.append("price", "4500000");
form.append("stock", "12");
form.append("categoryId", "1");
form.append("image", file); // input[type=file] dan

await api("/products", { method: "POST", body: form });
```

## AI agentiga copy-paste prompt
```text
Avval AGENTS.md, ROADMAP.md, docs/API.md, docs/ADMIN-PANEL.md va docs/VAZIFALAR/02-abdulloh-admin.md ni o'qi.
Men Abdullohman, rol: admin panel + baza. Branch: feature/admin.
Faqat frontend/src/app/seller/** va backend/prisma/** fayllarini o'zgartir. Prisma sxemasini buzma.
Boshqa faylga tegma, docs/API.md formatini o'zgartirma, yangi kutubxona qo'shishdan oldin so'ra.
Birinchi vazifa: prisma sxema/migratsiya/seedni tekshir, keyin seller panelda mahsulot CRUD va buyurtma statusini qil, oxirida Excel import sahifasini 02-abdulloh-admin.md shabloni asosida ulab chiq.
```

## Qabul mezoni
- Prisma migratsiya va seed ishlaydi, jadval nomlari kelishilgan sxemaga mos.
- Seller/admin mahsulot qo'sha oladi, rasm yuklanadi, ro'yxatda ko'rinadi.
- Buyurtmalar ro'yxati va status o'zgartirish ishlaydi.
- Excel import: xato qatorlar ko'rsatiladi, to'g'ri qatorlar bazaga kiradi.
- Boshqa rollar/fayllar buzilmaydi.
