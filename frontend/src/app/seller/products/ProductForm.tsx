"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { api, API_ORIGIN } from "@/lib/api";
import { useSession } from "@/lib/session";
import type { Category, Product } from "@/lib/types";

export default function ProductForm({ productId }: { productId?: number }) {
  const { token, user } = useSession();
  const router = useRouter();
  const isSeller = user?.role === "seller" || user?.role === "admin";
  const editing = typeof productId === "number";

  const [categories, setCategories] = useState<Category[]>([]);
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [price, setPrice] = useState("");
  const [stock, setStock] = useState("");
  const [categoryId, setCategoryId] = useState("");
  const [image, setImage] = useState<File | null>(null);
  const [existingImage, setExistingImage] = useState("");
  const [error, setError] = useState("");
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (!token || !isSeller) return;
    api<Category[]>("/categories")
      .then((data) => {
        setCategories(data);
        setCategoryId((current) => current || (data[0] ? String(data[0].id) : ""));
      })
      .catch((err: Error) => setError(err.message));
  }, [token, isSeller]);

  useEffect(() => {
    if (!token || !isSeller || !editing) return;
    api<Product>(`/products/${productId}`)
      .then((product) => {
        setTitle(product.title);
        setDescription(product.description);
        setPrice(String(product.price));
        setStock(String(product.stock));
        setCategoryId(String(product.category.id));
        setExistingImage(product.image);
      })
      .catch((err: Error) => setError(err.message));
  }, [token, isSeller, editing, productId]);

  async function submit(event: React.FormEvent) {
    event.preventDefault();
    setError("");
    if (!image && !editing) {
      setError("Mahsulot rasmi (jpg, png yoki webp) kerak.");
      return;
    }
    const form = new FormData();
    form.append("title", title.trim());
    form.append("description", description.trim());
    form.append("price", price.trim());
    form.append("stock", stock.trim());
    form.append("categoryId", categoryId);
    if (image) form.append("image", image);

    setSaving(true);
    try {
      await api<Product>(editing ? `/products/${productId}` : "/products", {
        method: editing ? "PUT" : "POST",
        body: form,
      });
      router.push("/seller/products");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Saqlab bo'lmadi");
    } finally {
      setSaving(false);
    }
  }

  if (!token || !isSeller) {
    return (
      <div className="surface p-6 space-y-4">
        <h1 className="text-3xl">{editing ? "Mahsulotni tahrirlash" : "Yangi mahsulot"}</h1>
        <p className="text-[var(--muted)]">Bu bo&apos;lim sotuvchilar uchun. Sotuvchi sifatida kiring.</p>
        <Link
          href={`/login?next=${editing ? `/seller/products/${productId}/edit` : "/seller/products/new"}`}
          className="btn btn-primary"
        >
          Kirish
        </Link>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h1 className="text-3xl sm:text-4xl">{editing ? "Mahsulotni tahrirlash" : "Yangi mahsulot"}</h1>
        <Link href="/seller/products" className="btn btn-outline !min-h-9 !text-sm">Orqaga</Link>
      </div>

      <form onSubmit={submit} className="surface p-6 space-y-5 max-w-2xl">
        <label className="field">
          Nomi
          <input
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            required
            maxLength={200}
            placeholder="Masalan: Samsung Galaxy A55"
          />
        </label>

        <label className="field">
          Tavsif
          <textarea
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            rows={3}
            placeholder="Qisqa tavsif"
          />
        </label>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <label className="field">
            Narx (so&apos;m)
            <input
              type="number"
              min={1}
              step={1}
              value={price}
              onChange={(e) => setPrice(e.target.value)}
              required
            />
          </label>
          <label className="field">
            Qoldiq
            <input
              type="number"
              min={0}
              step={1}
              value={stock}
              onChange={(e) => setStock(e.target.value)}
              required
            />
          </label>
          <label className="field">
            Kategoriya
            <select value={categoryId} onChange={(e) => setCategoryId(e.target.value)} required>
              <option value="">Tanlang</option>
              {categories.map((category) => (
                <option key={category.id} value={category.id}>{category.name}</option>
              ))}
            </select>
          </label>
        </div>

        <label className="field">
          Rasm {editing ? "(ixtiyoriy, yangisi bo'lmasa eskisi qoladi)" : "(jpg, png yoki webp, 5 MB gacha)"}
          <input
            type="file"
            accept="image/jpeg,image/png,image/webp"
            onChange={(e) => setImage(e.target.files?.[0] ?? null)}
            required={!editing}
          />
        </label>

        {existingImage && !image && (
          <img
            src={existingImage.startsWith("http") ? existingImage : API_ORIGIN + existingImage}
            alt={title || "Mahsulot rasmi"}
            className="h-28 w-28 rounded-lg border border-[var(--line)] object-cover"
          />
        )}

        {error && <p className="error-box" role="alert">{error}</p>}

        <div className="flex flex-wrap gap-3">
          <button type="submit" disabled={saving} className="btn btn-primary">
            {saving ? "Saqlanmoqda..." : "Saqlash"}
          </button>
          <Link href="/seller/products" className="btn btn-outline">Bekor qilish</Link>
        </div>
      </form>
    </div>
  );
}
