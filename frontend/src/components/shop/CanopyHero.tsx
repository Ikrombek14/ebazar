"use client";
import { motion } from "motion/react";
import { Button } from "@/components/ui/button";
import { useT } from "@/lib/i18n";

/**
 * Do'kon peshtoqi: xantal rangli ramka, ichida qora panjarali shift va chiroq chiziqlari,
 * o'ngda haqiqiy peshtoqdagidek hajmli qizil harflar. Sahifaning yagona "baland ovozli" joyi.
 */
export function CanopyHero({ count }: { count: number | null }) {
  const { t } = useT();
  // chiroqlar o'ng tomonda, matn ustidan o'tmaydi (telefonda faqat yuqori va pastki chet)
  const strips = [
    { top: "9%", left: "46%", w: "40%" },
    { top: "30%", left: "60%", w: "34%" },
    { top: "88%", left: "52%", w: "44%" },
  ];

  return (
    <section className="rounded-[1.4rem] bg-mustard p-2 shadow-[inset_0_-3px_0_rgb(0_0_0/0.12)] md:p-2.5">
      <div className="relative isolate overflow-hidden rounded-2xl bg-louvre text-white">
        {/* panjara (louvre) */}
        <div
          aria-hidden="true"
          className="absolute inset-0 -z-10 opacity-90"
          style={{
            backgroundImage:
              "repeating-linear-gradient(172deg, transparent 0 15px, rgb(255 255 255 / 0.06) 15px 17px, transparent 17px 21px, rgb(0 0 0 / 0.35) 21px 24px)",
          }}
        />
        {/* chiroq chiziqlari: sahifa ochilganda bir marta "yonadi" */}
        {strips.map((s, i) => (
          <motion.span
            key={i}
            aria-hidden="true"
            className="absolute -z-10 h-[3px] -rotate-[8deg] rounded-full bg-white/85 shadow-[0_0_18px_4px_rgb(255_255_255/0.25)]"
            style={{ top: s.top, left: s.left, width: s.w }}
            initial={{ opacity: 0, scaleX: 0.2 }}
            animate={{ opacity: 1, scaleX: 1 }}
            transition={{ delay: 0.15 + i * 0.12, duration: 0.7, ease: [0.2, 0, 0, 1] }}
          />
        ))}

        <div className="grid items-center gap-6 px-6 py-8 md:grid-cols-[1.1fr_1fr] md:px-10 md:py-12">
          <div className="max-w-xl">
            <h1 className="font-heading text-[2rem] leading-[1.05] font-extrabold tracking-[-0.03em] text-balance md:text-[3.1rem]">
              {t.heroTitle}
            </h1>
            <p className="mt-3 max-w-md text-[1.02rem] text-pretty text-white/75">{t.heroText}</p>
            <div className="mt-6 flex flex-wrap items-center gap-4">
              <Button asChild className="h-12 rounded-xl px-6 text-base font-semibold shadow-[0_6px_18px_-6px_rgb(227_32_47/0.8)]">
                <a href="#katalog">{t.heroCta}</a>
              </Button>
              {count !== null && <span className="price text-sm text-white/65">{t.productsCount(count)}</span>}
            </div>
          </div>

          {/* hajmli belgi: peshtoqdagi qizil harflar */}
          <p
            aria-hidden="true"
            className="hidden justify-self-end font-heading text-[5.6rem] leading-none font-extrabold tracking-[-0.04em] text-[#ff2a3a] select-none md:block lg:text-[7rem]"
            style={{
              textShadow:
                "1px 1px 0 #c3121f, 2px 2px 0 #b10f1b, 3px 3px 0 #a00d18, 4px 4px 0 #8f0b15, 5px 5px 0 #7d0912, 7px 10px 18px rgb(0 0 0 / 0.55)",
              transform: "rotate(-4deg)",
            }}
          >
            <span className="text-white" style={{ textShadow: "1px 1px 0 #d9d9d9, 2px 2px 0 #c4c4c4, 3px 3px 0 #b0b0b0, 4px 4px 0 #9c9c9c, 5px 5px 0 #888, 7px 10px 18px rgb(0 0 0 / 0.55)" }}>
              e
            </span>
            bazar
          </p>
        </div>
      </div>
    </section>
  );
}
