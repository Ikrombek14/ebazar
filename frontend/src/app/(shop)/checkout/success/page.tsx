"use client";

import { Suspense } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";

function SuccessContent() {
  const orderId = useSearchParams().get("order");

  return (
    <div className="surface p-8 sm:p-12 max-w-2xl mx-auto space-y-5">
      <span className="badge">Tasdiqlandi</span>
      <h1 className="text-3xl sm:text-4xl">Buyurtma qabul qilindi</h1>
      <p className="text-[var(--muted)]">
        {orderId ? `Buyurtma raqami: #${orderId}. ` : ""}
        Sotuvchi buyurtmani ko&apos;rib, yetkazib berish holatini yangilaydi.
      </p>
      <div className="flex flex-wrap gap-3">
        <Link href="/orders" className="btn btn-primary">Mening buyurtmalarim</Link>
        <Link href="/" className="btn btn-outline">Xaridni davom ettirish</Link>
      </div>
    </div>
  );
}

export default function SuccessPage() {
  return (
    <Suspense fallback={<p className="text-[var(--muted)]">Yuklanmoqda...</p>}>
      <SuccessContent />
    </Suspense>
  );
}
