"use client";
import { useEffect } from "react";
import { motion } from "motion/react";
import { endMorph, isMorphing } from "@/components/shop/use-morph";

// template har sahifa almashganda qayta o'rnatiladi: yangi sahifa yengil ko'tarilib chiqadi.
// Birinchi ochilishda animatsiya yo'q — kontent serverdan tayyor keladi va darhol ko'rinadi.
let firstPaint = true;

export default function ShopTemplate({ children }: { children: React.ReactNode }) {
  // karta rasmi o'sib o'tayotganda sahifa qimirlamaydi: ikki harakat bir-biriga xalaqit beradi
  const animate = !firstPaint && !isMorphing();
  // faqat brauzerda, o'rnatilgandan keyin: serverda bu o'zgaruvchi so'rovlar orasida yashab qoladi
  useEffect(() => {
    firstPaint = false;
    endMorph();
  }, []);
  return (
    <motion.div
      initial={animate ? { opacity: 0, y: 14 } : false}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.38, ease: [0.2, 0, 0, 1] }}
    >
      {children}
    </motion.div>
  );
}
