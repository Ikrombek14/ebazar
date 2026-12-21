"use client";
import { useEffect, useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import { LogoMark } from "./Logo";

const ease = [0.2, 0, 0, 1] as const;
const letters = ["b", "a", "z", "a", "r"];

/**
 * Kirish animatsiyasi: sessiyada bir marta, ~1.3 s. Peshtoq chiroqlari yonadi, sumka belgisi chiqadi,
 * "ebazar" harflari ko'tariladi, keyin parda yuqoriga ketadi. Bosilsa darhol yopiladi.
 * Ko'rsatish/ko'rsatmaslikni layout'dagi inline skript hal qiladi (html[data-intro]), shuning uchun miltillamaydi.
 */
export function IntroSplash() {
  const [open, setOpen] = useState(true);

  useEffect(() => {
    // data-intro bo'lmasa, parda CSS orqali allaqachon yashirin (display: none).
    if (!document.documentElement.hasAttribute("data-intro")) return;
    try {
      sessionStorage.setItem("intro", "1");
    } catch {}
    const id = setTimeout(() => setOpen(false), 1350);
    return () => clearTimeout(id);
  }, []);

  return (
    <AnimatePresence onExitComplete={() => document.documentElement.removeAttribute("data-intro")}>
      {open && (
        <motion.div
          className="intro-splash fixed inset-0 z-[100] cursor-pointer flex-col items-center justify-center overflow-hidden bg-louvre text-white"
          onClick={() => setOpen(false)}
          exit={{ y: "-100%", transition: { duration: 0.55, ease: [0.7, 0, 0.2, 1] } }}
          aria-hidden="true"
        >
          {/* xantal peshtoq chizig'i */}
          <motion.div
            className="absolute inset-x-0 top-0 h-2 origin-left bg-mustard"
            initial={{ scaleX: 0 }}
            animate={{ scaleX: 1 }}
            transition={{ duration: 0.6, ease }}
          />
          {/* panjara + chiroqlar */}
          <div
            className="absolute inset-0 opacity-80"
            style={{
              backgroundImage:
                "repeating-linear-gradient(172deg, transparent 0 15px, rgb(255 255 255 / 0.05) 15px 17px, transparent 17px 21px, rgb(0 0 0 / 0.35) 21px 24px)",
            }}
          />
          {[30, 62].map((top, i) => (
            <motion.span
              key={top}
              className="absolute left-[-10%] h-[3px] w-[60%] -rotate-[8deg] rounded-full bg-white/80 shadow-[0_0_24px_6px_rgb(255_255_255/0.22)]"
              style={{ top: `${top}%` }}
              initial={{ opacity: 0, x: "-30%" }}
              animate={{ opacity: [0, 1, 0.6, 1], x: "0%" }}
              transition={{ delay: 0.1 + i * 0.12, duration: 0.6, ease }}
            />
          ))}

          <div className="relative flex items-center gap-3">
            <motion.div
              initial={{ scale: 0.6, opacity: 0, rotate: -12 }}
              animate={{ scale: 1, opacity: 1, rotate: 0 }}
              transition={{ type: "spring", stiffness: 260, damping: 18, delay: 0.2 }}
              className="[--background:#1b1c20]"
            >
              <LogoMark className="size-16 md:size-20" />
            </motion.div>
            <p
              className="flex font-heading text-6xl leading-none font-extrabold tracking-[-0.04em] md:text-8xl"
              style={{ textShadow: "1px 1px 0 #b10f1b, 2px 2px 0 #a00d18, 3px 3px 0 #8f0b15, 4px 4px 0 #7d0912, 6px 9px 16px rgb(0 0 0 / 0.5)" }}
            >
              <motion.span
                className="text-white"
                style={{ textShadow: "1px 1px 0 #ccc, 2px 2px 0 #b5b5b5, 3px 3px 0 #9e9e9e, 4px 4px 0 #888, 6px 9px 16px rgb(0 0 0 / 0.5)" }}
                initial={{ y: 40, opacity: 0 }}
                animate={{ y: 0, opacity: 1 }}
                transition={{ delay: 0.35, duration: 0.45, ease }}
              >
                e
              </motion.span>
              {letters.map((l, i) => (
                <motion.span
                  key={i}
                  className="text-[#ff2a3a]"
                  initial={{ y: 40, opacity: 0 }}
                  animate={{ y: 0, opacity: 1 }}
                  transition={{ delay: 0.42 + i * 0.05, duration: 0.45, ease }}
                >
                  {l}
                </motion.span>
              ))}
            </p>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
