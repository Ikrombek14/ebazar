"use client";
import { useT } from "@/lib/i18n";

/** Klaviatura bilan yurganlar uchun: Tab bosilganda chiqadi va menyuni o'tkazib yuboradi. */
export function SkipLink() {
  const { t } = useT();
  return (
    <a href="#main" className="sr-only focus:not-sr-only focus:fixed focus:top-2 focus:left-2 focus:z-[60] focus:rounded-xl focus:bg-foreground focus:px-4 focus:py-3 focus:text-background">
      {t.skipToContent}
    </a>
  );
}
