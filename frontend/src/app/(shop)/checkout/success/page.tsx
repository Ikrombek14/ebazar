// EGASI: Ibrohim — ROADMAP.md, 9-vazifa
"use client";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { Suspense } from "react";
import { motion } from "motion/react";
import { CircleCheck } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useT } from "@/lib/i18n";

export default function Page() {
  return (
    <Suspense>
      <Success />
    </Suspense>
  );
}

function Success() {
  const { t } = useT();
  const id = useSearchParams().get("id");
  return (
    <div className="mx-auto flex max-w-md flex-col items-center py-16 text-center">
      <motion.span
        initial={{ scale: 0.5, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        transition={{ type: "spring", stiffness: 320, damping: 16 }}
        className="grid size-20 place-items-center rounded-full bg-success/12 text-success"
      >
        <CircleCheck className="size-11" strokeWidth={1.8} />
      </motion.span>
      <h1 className="mt-6 font-heading text-2xl font-semibold tracking-[-0.02em] md:text-3xl">{t.successTitle}</h1>
      {id && (
        <p className="mt-3 text-muted-foreground">
          {t.orderNumber}: <span className="price font-semibold text-foreground">№{id}</span>
        </p>
      )}
      <p className="mt-2 text-muted-foreground">{t.successText}</p>
      <div className="mt-8 flex w-full flex-col gap-3 sm:flex-row">
        <Button asChild variant="outline" className="h-12 flex-1 rounded-xl">
          <Link href="/orders">{t.myOrders}</Link>
        </Button>
        <Button asChild className="h-12 flex-1 rounded-xl font-semibold">
          <Link href="/">{t.continueShopping}</Link>
        </Button>
      </div>
    </div>
  );
}
