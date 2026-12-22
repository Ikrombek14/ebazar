"use client";
import { useEffect, useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { useT } from "@/lib/i18n";
import { imageUrl } from "@/lib/shop-data";

/** Buyurtma ketayotganda kamida shuncha turadi — animatsiya ko'rinib ulgursin. */
export const OVERLAY_MIN_MS = 2200;

// mahsulotlar sumkaga to'rt tomondan uchib kiradi
const FROM = [
  { x: -230, y: -150, r: -24 },
  { x: 230, y: -170, r: 20 },
  { x: -250, y: 90, r: 16 },
  { x: 250, y: 110, r: -18 },
];

/**
 * Ebazar buyurtma ekrani: savatdagi mahsulot rasmlari brend sumkasiga tushadi,
 * sumka har birini "yutib" sakraydi, ostida peshtoq rangidagi chiziq to'ladi.
 */
export function OrderOverlay({ open, images }: { open: boolean; images: string[] }) {
  const { t } = useT();
  const reduce = useReducedMotion();
  const [step, setStep] = useState(0);
  const pics = images.slice(0, 4);

  useEffect(() => {
    if (!open) return;
    const id = setInterval(() => setStep((s) => Math.min(s + 1, t.placingSteps.length - 1)), 750);
    return () => {
      clearInterval(id);
      setStep(0);
    };
  }, [open, t.placingSteps.length]);

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          key="order-overlay"
          role="status"
          aria-live="polite"
          className="fixed inset-0 z-[100] grid place-items-center overflow-hidden bg-louvre text-white"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0, transition: { duration: 0.25 } }}
        >
          {/* peshtoq panjarasi */}
          <div
            aria-hidden="true"
            className="absolute inset-0 opacity-90"
            style={{
              backgroundImage:
                "repeating-linear-gradient(172deg, transparent 0 15px, rgb(255 255 255 / 0.05) 15px 17px, transparent 17px 21px, rgb(0 0 0 / 0.35) 21px 24px)",
            }}
          />
          <motion.div
            aria-hidden="true"
            className="absolute size-[38rem] rounded-full bg-primary/25 blur-3xl"
            animate={reduce ? undefined : { scale: [0.9, 1.08, 0.9] }}
            transition={{ duration: 2.4, repeat: Infinity, ease: "easeInOut" }}
          />

          <div className="relative flex flex-col items-center px-6 text-center">
            <div className="relative grid size-56 place-items-center">
              {!reduce &&
                pics.map((src, i) => (
                  <motion.span
                    key={src + i}
                    className="absolute z-0 size-20 overflow-hidden rounded-2xl bg-white p-1.5 shadow-[0_18px_40px_-12px_rgb(0_0_0/0.6)]"
                    initial={{ x: FROM[i].x, y: FROM[i].y, rotate: FROM[i].r, opacity: 0, scale: 1 }}
                    animate={{
                      x: [FROM[i].x, FROM[i].x * 0.35, 0],
                      y: [FROM[i].y, -130, 10],
                      rotate: [FROM[i].r, FROM[i].r / 2, 0],
                      opacity: [0, 1, 1, 0],
                      scale: [1, 1, 0.35],
                    }}
                    transition={{ delay: 0.2 + i * 0.3, duration: 0.75, ease: [0.4, 0, 0.2, 1], times: [0, 0.55, 1] }}
                  >
                    {/* eslint-disable-next-line @next/next/no-img-element -- tashqi rasm */}
                    <img src={imageUrl(src)} alt="" className="size-full object-contain" />
                  </motion.span>
                ))}

              <Bag count={pics.length} reduce={!!reduce} />
            </div>

            <div className="mt-4 h-7 overflow-hidden">
              <AnimatePresence mode="wait" initial={false}>
                <motion.p
                  key={step}
                  className="text-lg font-semibold"
                  initial={{ y: 18, opacity: 0 }}
                  animate={{ y: 0, opacity: 1 }}
                  exit={{ y: -18, opacity: 0 }}
                  transition={{ duration: 0.25, ease: [0.2, 0, 0, 1] }}
                >
                  {t.placingSteps[step]}
                </motion.p>
              </AnimatePresence>
            </div>

            <div className="mt-5 h-1.5 w-56 overflow-hidden rounded-full bg-white/12">
              <motion.div
                className="h-full rounded-full bg-gradient-to-r from-mustard to-primary"
                initial={{ width: "4%" }}
                animate={{ width: "100%" }}
                transition={{ duration: OVERLAY_MIN_MS / 1000, ease: [0.3, 0, 0.2, 1] }}
              />
            </div>
            <p className="mt-6 font-heading text-xl font-extrabold tracking-[-0.03em]">
              e<span className="text-primary">bazar</span>
            </p>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}

/** Katta sumka: har bir mahsulot tushganda biroz cho'kib, keyin sakraydi; "e" harfi chiziladi. */
function Bag({ count, reduce }: { count: number; reduce: boolean }) {
  // har tushish vaqtiga mos "yutish" sakrashi
  const hits = Array.from({ length: count }, (_, i) => 0.2 + i * 0.3 + 0.72);
  const total = OVERLAY_MIN_MS / 1000;
  const times = [0, ...hits.flatMap((h) => [h / total, Math.min((h + 0.12) / total, 1), Math.min((h + 0.28) / total, 1)]), 1];
  const scaleY = [1, ...hits.flatMap(() => [0.86, 1.08, 1]), 1];

  return (
    <motion.svg
      viewBox="0 0 120 120"
      className="relative z-10 size-40 drop-shadow-[0_24px_40px_rgb(0_0_0/0.55)]"
      initial={{ scale: 0.6, opacity: 0, y: 20 }}
      animate={reduce ? { scale: 1, opacity: 1, y: 0 } : { scale: 1, opacity: 1, y: 0, scaleY }}
      transition={reduce ? { duration: 0.3 } : { duration: total, times: count ? times : undefined, scale: { type: "spring", stiffness: 260, damping: 18 }, opacity: { duration: 0.3 }, y: { type: "spring", stiffness: 260, damping: 18 } }}
      style={{ originY: 1 }}
      aria-hidden="true"
    >
      <motion.path
        d="M40 40V32a20 20 0 0 1 40 0v8"
        fill="none"
        stroke="#fff"
        strokeWidth="9"
        strokeLinecap="round"
        initial={{ pathLength: 0 }}
        animate={{ pathLength: 1 }}
        transition={{ duration: 0.6, delay: 0.1 }}
      />
      <rect x="14" y="38" width="92" height="74" rx="22" fill="#e3202f" />
      <rect x="14" y="38" width="92" height="12" rx="6" fill="rgb(0 0 0 / 0.14)" />
      <motion.path
        d="M80 84a21 21 0 1 1 3.4-15.6H43"
        fill="none"
        stroke="#fff"
        strokeWidth="9"
        strokeLinecap="round"
        strokeLinejoin="round"
        initial={{ pathLength: 0 }}
        animate={{ pathLength: 1 }}
        transition={{ duration: 0.9, delay: 0.35, ease: [0.4, 0, 0.2, 1] }}
      />
    </motion.svg>
  );
}
