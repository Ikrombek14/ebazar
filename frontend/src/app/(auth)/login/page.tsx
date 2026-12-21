// EGASI: Doniyor — ROADMAP.md, 2-vazifa
"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState, type FormEvent } from "react";
import { login, USE_MOCK } from "@/lib/auth";
import { Button, ErrorBox, Field, Input } from "@/app/seller/_components/ui";
import { errorMessage } from "@/app/seller/_lib/data";
import { isValidPhone, normalizePhone } from "../_phone";

export default function LoginPage() {
  const router = useRouter();
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  async function onSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const form = new FormData(e.currentTarget);
    const phone = normalizePhone(String(form.get("phone")));
    const password = String(form.get("password"));
    if (!isValidPhone(phone)) return setError("Telefon raqam +998 XX XXX XX XX ko'rinishida bo'lsin");

    setError("");
    setLoading(true);
    try {
      const user = await login(phone, password);
      router.replace(user.role === "seller" ? "/seller/products" : "/");
    } catch (err) {
      setError(errorMessage(err));
      setLoading(false);
    }
  }

  return (
    <>
      <h1 className="text-xl font-semibold text-zinc-900">Kirish</h1>
      <p className="mt-1 text-sm text-zinc-500">Telefon raqamingiz va parolingizni kiriting</p>

      <form onSubmit={onSubmit} className="mt-6 space-y-4">
        <Field label="Telefon raqam">
          <Input name="phone" type="tel" placeholder="+998 90 123 45 67" autoComplete="tel" required />
        </Field>
        <Field label="Parol">
          <Input name="password" type="password" autoComplete="current-password" required />
        </Field>
        {error && <ErrorBox>{error}</ErrorBox>}
        <Button type="submit" disabled={loading} className="w-full">
          {loading ? "Kirilmoqda..." : "Kirish"}
        </Button>
      </form>

      <p className="mt-6 text-center text-sm text-zinc-600">
        Akkauntingiz yo&apos;qmi?{" "}
        <Link href="/register" className="font-medium text-emerald-700 hover:underline">
          Ro&apos;yxatdan o&apos;ting
        </Link>
      </p>

      {USE_MOCK && (
        <p className="mt-4 rounded-lg bg-zinc-50 px-3 py-2 text-xs text-zinc-500">
          Sinov rejimi. Sotuvchi: +998900000001, xaridor: +998900000002, parol: 123456
        </p>
      )}
    </>
  );
}
