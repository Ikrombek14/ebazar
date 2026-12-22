// EGASI: Ibrohim — ROADMAP.md, 9-vazifa
"use client";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { Suspense, useEffect, useState } from "react";
import { motion } from "motion/react";
import { Confetti, SuccessMark } from "@/components/shop/Celebration";
import { Button } from "@/components/ui/button";
import { useT } from "@/lib/i18n";

export default function Page() {
  return (
    <Suspense>
      <Success />
    </Suspense>
  );
}

const rise = (delay: number) => ({
  initial: { opacity: 0, y: 14 },
  animate: { opacity: 1, y: 0 },
  transition: { delay, duration: 0.45, ease: [0.2, 0, 0, 1] as const },
});

function Success() {
  const { t } = useT();
  const id = useSearchParams().get("id");
  const [party, setParty] = useState(false);

  // Konfetti faqat haqiqiy xariddan keyin bir marta: sahifani yangilasa qaytadan otilmaydi
  useEffect(() => {
    let fire = false;
    try {
      fire = !!id && sessionStorage.getItem("celebrate") === id;
    } catch {}
    if (!fire) return;
    // belgi taymer ichida o'chiriladi: dev rejimida effekt ikki marta ishlaydi, birinchisi bekor qilinadi
    const tm = setTimeout(() => {
      setParty(true);
      try {
        sessionStorage.removeItem("celebrate");
      } catch {}
    }, 0);
    return () => clearTimeout(tm);
  }, [id]);

  return (
    <div className="mx-auto flex max-w-md flex-col items-center py-14 text-center">
      {party && <Confetti />}
      <SuccessMark />
      <motion.p {...rise(0.45)} className="mt-8 text-sm font-semibold text-success">
        {t.celebrate}
      </motion.p>
      <motion.h1 {...rise(0.55)} className="mt-2 font-heading text-2xl font-semibold tracking-[-0.02em] md:text-3xl">
        {t.successTitle}
      </motion.h1>
      {id && (
        <motion.p {...rise(0.65)} className="mt-4 rounded-full bg-card px-4 py-1.5 text-muted-foreground ring-1 ring-border">
          {t.orderNumber}: <span className="price font-semibold text-foreground">№{id}</span>
        </motion.p>
      )}
      <motion.p {...rise(0.72)} className="mt-3 text-muted-foreground">
        {t.successText}
      </motion.p>
      <motion.div {...rise(0.82)} className="mt-8 flex w-full flex-col gap-3 sm:flex-row">
        <Button asChild variant="outline" className="h-12 flex-1 rounded-xl">
          <Link href="/orders">{t.myOrders}</Link>
        </Button>
        <Button asChild className="h-12 flex-1 rounded-xl font-semibold">
          <Link href="/">{t.continueShopping}</Link>
        </Button>
      </motion.div>
    </div>
  );
}
