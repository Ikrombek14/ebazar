"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { api, ApiError, API_ORIGIN } from "@/lib/api";
import { useSession } from "@/lib/session";
import type { Category } from "@/lib/types";

type Row = {
  row: number;
  title: string;
  description: string;
  price: number;
  stock: number;
  categoryId: number;
  imageUrl: string;
};

type RowError = { row: number; message: string };

const ALIASES: Record<string, string> = {
  title: "title",
  nom: "title",
  name: "title",
  description: "description",
  tavsif: "description",
  price: "price",
  narx: "price",
  stock: "stock",
  qoldiq: "stock",
  categoryid: "categoryId",
  category: "categoryId",
  kategoriya: "categoryId",
  imageurl: "imageUrl",
  rasm: "imageUrl",
};

const PNG_1X1 = Uint8Array.from(
  atob("iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mP8z8BQDwAEhQGAhKmMIQAAAABJRU5ErkJggg=="),
  (char) => char.charCodeAt(0)
);
const ALLOWED_MIME = ["image/jpeg", "image/png", "image/webp"];

function parseInteger(value: unknown): number {
  const text = String(value ?? "").trim().replace(/\s+/g, "");
  if (!/^\d+$/.test(text)) return NaN;
  return Number(text);
}

function placeholderFile(): Promise<File> {
  return new Promise((resolve) => {
    const canvas = document.createElement("canvas");
    canvas.width = 480;
    canvas.height = 360;
    const ctx = canvas.getContext("2d");
    if (!ctx) {
      resolve(new File([PNG_1X1], "placeholder.png", { type: "image/png" }));
      return;
    }
    ctx.fillStyle = "#f5efe2";
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    ctx.fillStyle = "#b93d24";
    ctx.fillRect(0, 0, canvas.width, 12);
    ctx.fillStyle = "#1d5943";
    ctx.font = "bold 48px Georgia, serif";
    ctx.textAlign = "center";
    ctx.fillText("Ebazar", canvas.width / 2, canvas.height / 2 + 12);
    canvas.toBlob(
      (blob) => resolve(new File([blob ?? PNG_1X1], "placeholder.png", { type: "image/png" })),
      "image/png"
    );
  });
}

async function imageFromFileUrl(raw: string): Promise<File> {
  const url = new URL(raw.trim(), `${API_ORIGIN}/`);
  if (url.protocol !== "http:" && url.protocol !== "https:") {
    throw new Error("imageUrl faqat http/https yoki /uploads/... bo'lishi kerak");
  }
  const response = await fetch(url.toString());
  if (!response.ok) throw new Error("Rasmni yuklab bo'lmadi");
  const blob = await response.blob();
  if (!ALLOWED_MIME.includes(blob.type)) throw new Error("Rasm faqat jpg, png yoki webp bo'lishi kerak");
  const ext = blob.type === "image/jpeg" ? "jpg" : blob.type === "image/png" ? "png" : "webp";
  return new File([blob], `import.${ext}`, { type: blob.type });
}

export default function ImportProductsPage() {
  const { token, user } = useSession();
  const isSeller = user?.role === "seller" || user?.role === "admin";
  const [categories, setCategories] = useState<Category[]>([]);
  const [rows, setRows] = useState<Row[]>([]);
  const [errors, setErrors] = useState<RowError[]>([]);
  const [status, setStatus] = useState("");
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (!token || !isSeller) return;
    api<Category[]>("/categories")
      .then(setCategories)
      .catch((err: Error) => setStatus(err.message));
  }, [token, isSeller]);

  function downloadTemplate() {
    const first = categories[0]?.id ?? 1;
    const csv =
      "title,description,price,stock,categoryId,imageUrl\r\n" +
      `Namuna mahsulot,Qisqa tavsif,350000,10,${first},\r\n`;
    const url = URL.createObjectURL(new Blob(["\ufeff" + csv], { type: "text/csv;charset=utf-8" }));
    const link = document.createElement("a");
    link.href = url;
    link.download = "ebazar-import-namuna.csv";
    link.click();
    URL.revokeObjectURL(url);
  }

  async function handleFile(file: File) {
    setStatus("");
    setErrors([]);
    setRows([]);
    try {
      const XLSX = await import("xlsx");
      const buffer = await file.arrayBuffer();
      const book = XLSX.read(buffer, { type: "array" });
      const sheet = book.Sheets[book.SheetNames[0]];
      const raw = XLSX.utils.sheet_to_json<Record<string, unknown>>(sheet, { defval: "" });
      if (raw.length === 0) {
        setStatus("Faylda ma'lumot qatori yo'q.");
        return;
      }

      const headers = Object.keys(raw[0]);
      const canonical: Record<string, string> = {};
      for (const header of headers) {
        const key = ALIASES[header.trim().toLowerCase()];
        if (key) canonical[header] = key;
      }
      const present = new Set(Object.values(canonical));
      const required = ["title", "price", "stock", "categoryId"];
      const missing = required.filter((field) => !present.has(field));
      if (missing.length > 0) {
        setStatus(`Kerakli ustunlar yo'q: ${missing.join(", ")}.`);
        return;
      }

      const nextRows: Row[] = [];
      const nextErrors: RowError[] = [];
      raw.forEach((record, index) => {
        const rowNum = index + 2;
        const values: Record<string, unknown> = {};
        for (const [header, key] of Object.entries(canonical)) {
          values[key] = record[header];
        }
        const title = String(values.title ?? "").trim();
        const description = String(values.description ?? "").trim();
        const price = parseInteger(values.price);
        const stock = parseInteger(values.stock);
        const categoryRaw = String(values.categoryId ?? "").trim();
        const category =
          categories.find((item) => String(item.id) === categoryRaw) ||
          categories.find((item) => item.name.toLowerCase() === categoryRaw.toLowerCase());
        const imageUrl = String(values.imageUrl ?? "").trim();

        if (!title) return nextErrors.push({ row: rowNum, message: "title bo'sh" });
        if (!Number.isInteger(price) || price <= 0) return nextErrors.push({ row: rowNum, message: "price noto'g'ri" });
        if (!Number.isInteger(stock) || stock < 0) return nextErrors.push({ row: rowNum, message: "stock noto'g'ri" });
        if (!category) return nextErrors.push({ row: rowNum, message: "categoryId topilmadi" });

        nextRows.push({ row: rowNum, title, description, price, stock, categoryId: category.id, imageUrl });
      });

      setRows(nextRows);
      setErrors(nextErrors);
      setStatus(`${nextRows.length} ta qator tayyor, ${nextErrors.length} ta xato.`);
    } catch (err) {
      setStatus(err instanceof Error ? `Faylni o'qib bo'lmadi: ${err.message}` : "Faylni o'qib bo'lmadi.");
    }
  }

  async function uploadRows() {
    setLoading(true);
    setStatus("");
    let ok = 0;
    const fail: RowError[] = [...errors];
    const fallback = await placeholderFile();

    for (const row of rows) {
      const form = new FormData();
      form.append("title", row.title);
      form.append("description", row.description);
      form.append("price", String(row.price));
      form.append("stock", String(row.stock));
      form.append("categoryId", String(row.categoryId));
      try {
        const image = row.imageUrl ? await imageFromFileUrl(row.imageUrl) : fallback;
        form.append("image", image);
        await api("/products", { method: "POST", body: form });
        ok += 1;
      } catch (err) {
        const message = err instanceof ApiError ? err.message : err instanceof Error ? err.message : "Xatolik yuz berdi";
        fail.push({ row: row.row, message });
      }
    }

    setErrors(fail);
    setStatus(`${ok} ta mahsulot yuklandi, ${fail.length} ta xato.`);
    setRows([]);
    setLoading(false);
  }

  if (!token || !isSeller) {
    return (
      <div className="surface p-6 space-y-4">
        <h1 className="text-3xl">Excel&apos;dan tovar yuklash</h1>
        <p className="text-[var(--muted)]">Bu bo&apos;lim sotuvchilar uchun. Sotuvchi sifatida kiring.</p>
        <Link href="/login?next=/seller/products/import" className="btn btn-primary">Kirish</Link>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h1 className="text-3xl sm:text-4xl">Excel&apos;dan tovar yuklash</h1>
        <Link href="/seller/products" className="btn btn-outline !min-h-9 !text-sm">Mahsulotlarga qaytish</Link>
      </div>

      <div className="surface p-6 space-y-4">
        <p className="text-sm text-[var(--muted)]">
          Ustunlar: <code>title, description, price, stock, categoryId</code> (ixtiyoriy <code>imageUrl</code>).
          Rasm berilmasa umumiy rasm qo&apos;yiladi. Birinchi qator sarlavha bo&apos;lishi kerak.
        </p>

        <div className="flex flex-wrap items-center gap-3">
          <input
            type="file"
            accept=".xlsx,.xls,.csv"
            onChange={(e) => {
              const file = e.target.files?.[0];
              if (file) void handleFile(file);
            }}
            className="block text-sm"
          />
          <button type="button" onClick={downloadTemplate} className="btn btn-outline !min-h-9 !text-sm">
            Namuna yuklash
          </button>
          <button
            type="button"
            onClick={() => void uploadRows()}
            disabled={loading || rows.length === 0}
            className="btn btn-primary !min-h-9 !text-sm"
          >
            {loading ? "Yuklanmoqda..." : "Yuklash"}
          </button>
        </div>

        {status && <p className="text-sm font-medium" role="status">{status}</p>}

        {rows.length > 0 && (
          <p className="text-sm text-[var(--muted)]">
            Yuklashga tayyor: {rows.length} ta qator (rasm tanlanmagan qatorlarga umumiy rasm qo&apos;yiladi).
          </p>
        )}

        {errors.length > 0 && (
          <div className="rounded-lg border border-[#e2b5a9] bg-[#fdf0ec] p-4">
            <p className="font-semibold text-[#8a2916]">Xatolar ({errors.length})</p>
            <ul className="mt-2 list-disc pl-5 text-sm text-[#8a2916] space-y-1">
              {errors.map((err, index) => (
                <li key={`${err.row}-${index}`}>Qator {err.row}: {err.message}</li>
              ))}
            </ul>
          </div>
        )}
      </div>
    </div>
  );
}
