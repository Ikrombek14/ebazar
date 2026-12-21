// EGASI: Doniyor — ROADMAP.md, 2-vazifa
"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState, type FormEvent } from "react";
import { register, type RegisterInput } from "@/lib/auth";
import { Button, ErrorBox, Field, Input } from "@/app/seller/_components/ui";
import { errorMessage } from "@/app/seller/_lib/data";
import { isValidPhone, normalizePhone } from "../_phone";

const ROLES: { value: RegisterInput["role"]; title: string; text: string }[] = [
  { value: "buyer", title: "Xaridor", text: "Mahsulot sotib olaman" },
  { value: "seller", title: "Sotuvchi", text: "Mahsulot sotaman" },
];

export default function RegisterPage() {
  const router = useRouter();
  const [role, setRole] = useState<RegisterInput["role"]>("buyer");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  async function onSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const form = new FormData(e.currentTarget);
    const name = String(form.get("name")).trim();
    const phone = normalizePhone(String(form.get("phone")));
    const password = String(form.get("password"));

    if (name.length < 2) return setError("Ismingizni kiriting");
    if (!isValidPhone(phone)) return setError("Telefon raqam +998 XX XXX XX XX ko'rinishida bo'lsin");
    if (password.length < 6) return setError("Parol kamida 6 ta belgidan iborat bo'lsin");

    setError("");
    setLoading(true);
    try {
      const user = await register({ name, phone, password, role });
      router.replace(user.role === "seller" ? "/seller/products" : "/");
    } catch (err) {
      setError(errorMessage(err));
      setLoading(false);
    }
  }

  return (
    <>
      <h1 className="text-xl font-semibold text-zinc-900">Ro&apos;yxatdan o&apos;tish</h1>
      <p className="mt-1 text-sm text-zinc-500">Bir daqiqada akkaunt oching</p>

      <form onSubmit={onSubmit} className="mt-6 space-y-4">
        <fieldset className="grid grid-cols-2 gap-2">
          <legend className="sr-only">Kim sifatida</legend>
          {ROLES.map((r) => (
            <label
              key={r.value}
              className={`cursor-pointer rounded-lg border px-3 py-2.5 text-sm transition-colors ${
                role === r.value
                  ? "border-emerald-500 bg-emerald-50 ring-2 ring-emerald-100"
                  : "border-zinc-300 hover:bg-zinc-50"
              }`}
            >
              <input
                type="radio"
                name="role"
                value={r.value}
                checked={role === r.value}
                onChange={() => setRole(r.value)}
                className="sr-only"
              />
              <span className="block font-medium text-zinc-900">{r.title}</span>
              <span className="block text-xs text-zinc-500">{r.text}</span>
            </label>
          ))}
        </fieldset>

        <Field label={role === "seller" ? "Do'kon yoki ism" : "Ism familiya"}>
          <Input name="name" autoComplete="name" required />
        </Field>
        <Field label="Telefon raqam">
          <Input name="phone" type="tel" placeholder="+998 90 123 45 67" autoComplete="tel" required />
        </Field>
        <Field label="Parol" hint="Kamida 6 ta belgi">
          <Input name="password" type="password" autoComplete="new-password" required minLength={6} />
        </Field>
        {error && <ErrorBox>{error}</ErrorBox>}
        <Button type="submit" disabled={loading} className="w-full">
          {loading ? "Yuborilmoqda..." : "Ro'yxatdan o'tish"}
        </Button>
      </form>

      <p className="mt-6 text-center text-sm text-zinc-600">
        Akkauntingiz bormi?{" "}
        <Link href="/login" className="font-medium text-emerald-700 hover:underline">
          Kirish
        </Link>
      </p>
    </>
  );
}
