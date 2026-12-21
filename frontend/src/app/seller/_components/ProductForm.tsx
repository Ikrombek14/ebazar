// EGASI: Doniyor — ROADMAP.md, 6-vazifa: mahsulot qo'shish / tahrirlash formasi (rasm bilan)
"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useState, type ChangeEvent, type FormEvent } from "react";
import type { Category, Product } from "@/lib/types";
import { createProduct, errorMessage, getCategories, imageUrl, updateProduct } from "../_lib/data";
import { Button, ErrorBox, Field, Input, Select, Textarea, linkButton } from "./ui";

const MAX_IMAGE_MB = 5;

export function ProductForm({ product }: { product?: Product }) {
  const router = useRouter();
  const editing = Boolean(product);
  const [categories, setCategories] = useState<Category[]>([]);
  const [preview, setPreview] = useState<string | null>(product ? imageUrl(product.image) : null);
  const [error, setError] = useState("");
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    getCategories()
      .then(setCategories)
      .catch((e) => setError(errorMessage(e)));
  }, []);

  useEffect(() => {
    return () => {
      if (preview?.startsWith("blob:")) URL.revokeObjectURL(preview);
    };
  }, [preview]);

  function onImage(e: ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    if (file.size > MAX_IMAGE_MB * 1024 * 1024) {
      e.target.value = "";
      return setError(`Rasm ${MAX_IMAGE_MB} MB dan oshmasin`);
    }
    setError("");
    setPreview(URL.createObjectURL(file));
  }

  async function onSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const form = new FormData(e.currentTarget);
    const title = String(form.get("title")).trim();
    const price = Number(form.get("price"));
    const stock = Number(form.get("stock"));
    const image = form.get("image") as File | null;
    const hasImage = image instanceof File && image.size > 0;

    if (title.length < 2) return setError("Mahsulot nomini kiriting");
    if (!Number.isInteger(price) || price <= 0) return setError("Narx musbat butun son bo'lsin");
    if (!Number.isInteger(stock) || stock < 0) return setError("Soni 0 yoki undan katta butun son bo'lsin");
    if (!form.get("categoryId")) return setError("Kategoriyani tanlang");
    if (!editing && !hasImage) return setError("Mahsulot rasmini yuklang");

    form.set("title", title);
    if (!hasImage) form.delete("image"); // tahrirlashda rasm tanlanmasa, eskisi qoladi

    setError("");
    setSaving(true);
    try {
      if (product) await updateProduct(product.id, form);
      else await createProduct(form);
      router.push("/seller/products");
    } catch (err) {
      setError(errorMessage(err));
      setSaving(false);
    }
  }

  return (
    <form onSubmit={onSubmit} className="grid gap-6 lg:grid-cols-[1fr_280px]">
      <div className="space-y-4 rounded-xl bg-white p-6 ring-1 ring-zinc-200">
        <Field label="Nomi">
          <Input name="title" defaultValue={product?.title} placeholder="Masalan: Samsung Galaxy A55" required />
        </Field>
        <Field label="Tavsif">
          <Textarea name="description" defaultValue={product?.description} placeholder="Rangi, o'lchami, xotirasi..." />
        </Field>
        <div className="grid gap-4 sm:grid-cols-2">
          <Field label="Narxi (so'm)">
            <Input name="price" type="number" min={1} step={1} inputMode="numeric" defaultValue={product?.price} required />
          </Field>
          <Field label="Omborda (dona)">
            <Input name="stock" type="number" min={0} step={1} inputMode="numeric" defaultValue={product?.stock ?? 1} required />
          </Field>
        </div>
        <Field label="Kategoriya">
          <Select
            name="categoryId"
            key={categories.length} // kategoriyalar kelgach defaultValue qayta qo'llanadi
            defaultValue={product?.category.id ?? ""}
            required
          >
            <option value="" disabled>
              {categories.length ? "Tanlang" : "Yuklanmoqda..."}
            </option>
            {categories.map((c) => (
              <option key={c.id} value={c.id}>
                {c.name}
              </option>
            ))}
          </Select>
        </Field>
      </div>

      <div className="space-y-4">
        <div className="rounded-xl bg-white p-6 ring-1 ring-zinc-200">
          <span className="text-sm font-medium text-zinc-700">Rasm</span>
          <label className="mt-1.5 flex aspect-square cursor-pointer items-center justify-center overflow-hidden rounded-lg border border-dashed border-zinc-300 bg-zinc-50 hover:border-emerald-400">
            {preview ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img src={preview} alt="Mahsulot rasmi" className="size-full object-cover" />
            ) : (
              <span className="px-4 text-center text-sm text-zinc-500">Rasm tanlash uchun bosing</span>
            )}
            <input name="image" type="file" accept="image/*" onChange={onImage} className="sr-only" />
          </label>
          <p className="mt-2 text-xs text-zinc-500">JPG yoki PNG, {MAX_IMAGE_MB} MB gacha</p>
        </div>

        {error && <ErrorBox>{error}</ErrorBox>}
        <div className="flex gap-2">
          <Button type="submit" disabled={saving} className="flex-1">
            {saving ? "Saqlanmoqda..." : editing ? "Saqlash" : "Qo'shish"}
          </Button>
          <Link href="/seller/products" className={linkButton("secondary")}>
            Bekor
          </Link>
        </div>
      </div>
    </form>
  );
}
