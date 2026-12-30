"use client";

import { useState } from "react";
import Link from "next/link";
import { api } from "@/lib/api";
import { setSession } from "@/lib/session";
import type { User } from "@/lib/types";

export default function LoginPage() {
  const [phone, setPhone] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  async function submit(event: React.FormEvent) {
    event.preventDefault();
    setBusy(true);
    setError("");
    try {
      const data = await api<{ token: string; user: User }>("/auth/login", {
        method: "POST",
        body: JSON.stringify({ phone, password }),
      });
      setSession(data.token, data.user);
      const next = new URLSearchParams(window.location.search).get("next");
      window.location.href = next?.startsWith("/") ? next : "/";
    } catch (err) {
      setError(err instanceof Error ? err.message : "Kirib bo'lmadi");
    } finally {
      setBusy(false);
    }
  }

  return (
    <main className="mx-auto max-w-md flex-1 px-4 py-12 w-full">
      <form onSubmit={submit} className="surface p-6 sm:p-8 space-y-5">
        <h1 className="text-3xl">Kirish</h1>
        <label className="field" htmlFor="login-phone">
          Telefon
          <input id="login-phone" required value={phone} onChange={(e) => setPhone(e.target.value)} placeholder="+998901234567" autoComplete="tel" />
        </label>
        <label className="field" htmlFor="login-password">
          Parol
          <input id="login-password" required type="password" value={password} onChange={(e) => setPassword(e.target.value)} autoComplete="current-password" />
        </label>
        {error && <p className="error-box" role="alert">{error}</p>}
        <button type="submit" className="btn btn-primary w-full" disabled={busy}>
          {busy ? "Tekshirilmoqda..." : "Kirish"}
        </button>
        <p className="text-sm text-[var(--muted)]">
          Akkaunt yo&apos;qmi? <Link href="/register" className="font-semibold text-[var(--accent)] hover:underline">Ro&apos;yxatdan o&apos;ting</Link>
        </p>
      </form>
    </main>
  );
}
