"use client";
import { AnimatePresence, motion } from "motion/react";
import { formatPrice, useT } from "@/lib/i18n";

/** Summa o'zgarganda faqat o'zgargan raqamlar aylanadi, kassadagi hisoblagich kabi. */
export function RollingPrice({ value }: { value: number }) {
  const { t } = useT();
  const text = formatPrice(value, t);
  const chars = Array.from(text);
  return (
    <>
      <span className="sr-only">{text}</span>
      <span aria-hidden="true" className="inline-flex">
        {chars.map((ch, i) => {
          const place = chars.length - i; // o'ngdan sanaladi: xona qo'shilsa ham qolgan raqamlar joyida turadi
          if (!/\d/.test(ch)) return <span key={place} className="whitespace-pre">{ch}</span>;
          return (
            <span key={place} className="relative inline-grid overflow-hidden">
              <AnimatePresence mode="popLayout" initial={false}>
                <motion.span
                  key={ch}
                  initial={{ y: "-100%" }}
                  animate={{ y: 0 }}
                  exit={{ y: "100%" }}
                  transition={{ duration: 0.28, ease: [0.2, 0, 0, 1] }}
                >
                  {ch}
                </motion.span>
              </AnimatePresence>
            </span>
          );
        })}
      </span>
    </>
  );
}
