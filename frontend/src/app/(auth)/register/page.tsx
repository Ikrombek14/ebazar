"use client";

import { useState } from "react";
import Link from "next/link";
import { api } from "@/lib/api";
import { setSession } from "@/lib/session";
import type { User } from "@/lib/types";

export default function RegisterPage() {
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [password, setPassword] = useState("");
  const [role, setRole] = useState<"buyer" | "seller">("buyer");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  async function submit(event: React.FormEvent) {
    event.preventDefault();
    setBusy(true);
    setError("");
    try {
      const data = await api<{ token: string; user: User }>("/auth/register", {
        method: "POST",
        body: JSON.stringify({ name, phone, password, role }),
      });
      setSession(data.token, data.user);
      const next = new URLSearchParams(window.location.search).get("next");
      window.location.href = next?.startsWith("/") ? next : "/";
    } catch (err) {
      setError(err instanceof Error ? err.message : "Ro'yxatdan o'tib bo'lmadi");
    } finally {
      setBusy(false);
    }
  }

  return (
    <main className="mx-auto max-w-md flex-1 px-4 py-12 w-full">
      <form onSubmit={submit} className="surface p-6 sm:p-8 space-y-5">
        <h1 className="text-3xl">Ro&apos;yxatdan o&apos;tish</h1>
        <label className="field" htmlFor="reg-name">
          Ismingiz
          <input id="reg-name" required value={name} onChange={(e) => setName(e.target.value)} placeholder="Ali Valiyev" autoComplete="name" />
        </label>
        <label className="field" htmlFor="reg-phone">
          Telefon
          <input id="reg-phone" required value={phone} onChange={(e) => setPhone(e.target.value)} placeholder="+998901234567" autoComplete="tel" />
        </label>
        <label className="field" htmlFor="reg-password">
          Parol (kamida 6 ta belgi)
          <input id="reg-password" required minLength={6} type="password" value={password} onChange={(e) => setPassword(e.target.value)} autoComplete="new-password" />
        </label>
        <label className="field" htmlFor="reg-role">
          Rol
          <select id="reg-role" value={role} onChange={(e) => setRole(e.target.value as "buyer" | "seller")}>
            <option value="buyer">Xaridor</option>
            <option value="seller">Sotuvchi</option>
          </select>
        </label>
        {error && <p className="error-box" role="alert">{error}</p>}
        <button type="submit" className="btn btn-primary w-full" disabled={busy}>
          {busy ? "Yaratilmoqda..." : "Ro&apos;yxatdan o&apos;tish"}
        </button>
        <p className="text-sm text-[var(--muted)]">
          Akkauntingiz bormi? <Link href="/login" className="font-semibold text-[var(--accent)] hover:underline">Kiring</Link>
        </p>
      </form>
    </main>
  );
}
