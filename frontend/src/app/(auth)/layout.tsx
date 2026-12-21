// EGASI: Doniyor — kirish va ro'yxatdan o'tish sahifalari uchun umumiy ramka
import Link from "next/link";
import type { ReactNode } from "react";

export default function AuthLayout({ children }: { children: ReactNode }) {
  return (
    <div className="flex flex-1 flex-col items-center justify-center bg-zinc-50 px-4 py-12">
      <Link href="/" className="mb-8 text-2xl font-bold tracking-tight text-zinc-900">
        e<span className="text-emerald-600">bazar</span>
      </Link>
      <div className="w-full max-w-sm rounded-2xl bg-white p-6 shadow-sm ring-1 ring-zinc-200 sm:p-8">
        {children}
      </div>
    </div>
  );
}
