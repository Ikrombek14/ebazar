"use client";
import { useMemo } from "react";
import { motion, useReducedMotion } from "motion/react";

const COLORS = ["#e3202f", "#e2a72e", "#ffffff", "#14805e", "#ff6b74", "#f0b94a"];

/** Kichik deterministik tasodif: har ochilishda bir xil, gidratatsiya ham mos. */
function rand(seed: number) {
  const x = Math.sin(seed * 9301 + 49297) * 233280;
  return x - Math.floor(x);
}

/**
 * Bayram: markazdan brend rangidagi konfetti otiladi va pastga suzib tushadi.
 * Faqat bezak — ekran o'quvchidan yashirin, "kamroq harakat"da chizilmaydi.
 */
export function Confetti({ pieces = 90 }: { pieces?: number }) {
  const reduce = useReducedMotion();
  const bits = useMemo(
    () =>
      Array.from({ length: pieces }, (_, i) => {
        const angle = rand(i + 1) * Math.PI * 2;
        const power = 180 + rand(i + 7) * 320;
        return {
          x: Math.cos(angle) * power,
          y: Math.sin(angle) * power * 0.7 - 160,
          fall: 380 + rand(i + 13) * 380,
          rot: (rand(i + 19) - 0.5) * 1080,
          w: 6 + rand(i + 23) * 8,
          h: rand(i + 29) > 0.5 ? 6 + rand(i + 31) * 6 : 14 + rand(i + 37) * 6,
          round: rand(i + 41) > 0.7,
          color: COLORS[i % COLORS.length],
          delay: rand(i + 43) * 0.15,
          dur: 2.2 + rand(i + 47) * 1.4,
        };
      }),
    [pieces],
  );
  if (reduce) return null;

  return (
    <div aria-hidden="true" className="pointer-events-none fixed inset-0 z-[90] overflow-hidden">
      <div className="absolute top-[38%] left-1/2">
        {bits.map((b, i) => (
          <motion.span
            key={i}
            className="absolute block"
            style={{ width: b.w, height: b.h, background: b.color, borderRadius: b.round ? 999 : 2, boxShadow: "0 0 0 0.5px rgb(0 0 0 / 0.08)" }}
            initial={{ x: 0, y: 0, rotate: 0, opacity: 1, scale: 0.4 }}
            animate={{
              x: [0, b.x, b.x * 1.15],
              y: [0, b.y, b.y + b.fall],
              rotate: [0, b.rot * 0.4, b.rot],
              opacity: [1, 1, 0],
              scale: [0.4, 1, 1],
            }}
            transition={{ delay: b.delay, duration: b.dur, times: [0, 0.28, 1], ease: ["easeOut", "easeIn"] }}
          />
        ))}
      </div>
    </div>
  );
}

/** Belgi: halqalar tarqaladi, ichida tasdiq belgisi chiziladi. */
export function SuccessMark() {
  const reduce = useReducedMotion();
  return (
    <div className="relative grid size-28 place-items-center">
      {!reduce &&
        [0, 1, 2].map((i) => (
          <motion.span
            key={i}
            aria-hidden="true"
            className="absolute inset-0 rounded-full border-2 border-success"
            initial={{ scale: 0.6, opacity: 0.7 }}
            animate={{ scale: 1.9, opacity: 0 }}
            transition={{ delay: 0.25 + i * 0.35, duration: 1.4, ease: "easeOut" }}
          />
        ))}
      <motion.span
        className="grid size-28 place-items-center rounded-full bg-success text-white shadow-[0_18px_40px_-12px_rgb(20_128_94/0.7)]"
        initial={{ scale: 0.3, opacity: 0, rotate: -30 }}
        animate={{ scale: 1, opacity: 1, rotate: 0 }}
        transition={{ type: "spring", stiffness: 300, damping: 15 }}
      >
        <svg viewBox="0 0 52 52" className="size-14" aria-hidden="true">
          <motion.path
            d="M14 27 l8 8 l17 -18"
            fill="none"
            stroke="currentColor"
            strokeWidth="5.5"
            strokeLinecap="round"
            strokeLinejoin="round"
            initial={{ pathLength: 0 }}
            animate={{ pathLength: 1 }}
            transition={{ delay: 0.3, duration: 0.45, ease: [0.65, 0, 0.35, 1] }}
          />
        </svg>
      </motion.span>
    </div>
  );
}
