"use client";
import { AnimatePresence, motion } from "motion/react";
import { Heart } from "lucide-react";
import { toast } from "sonner";
import { useT } from "@/lib/i18n";
import { cn } from "@/lib/utils";
import { toggleFavorite, useIsFavorite } from "./use-favorites";

/** Yurakcha: bosilganda to'ladi va bir marta "uradi". Kartada rasm ustida, mahsulot sahifasida tugma yonida. */
export function FavoriteButton({ id, title, className = "" }: { id: number; title: string; className?: string }) {
  const { t } = useT();
  const on = useIsFavorite(id);

  return (
    <button
      type="button"
      aria-pressed={on}
      aria-label={on ? t.removeFavorite : t.addFavorite}
      onClick={() => {
        if (toggleFavorite(id)) toast(t.favAdded, { description: title, action: { label: t.undo, onClick: () => toggleFavorite(id) } });
      }}
      className={cn(
        "group/fav relative grid size-10 place-items-center rounded-full bg-card/90 shadow-[0_1px_3px_rgb(0_0_0/0.12)] backdrop-blur-sm transition-transform outline-none hover:scale-105 focus-visible:ring-3 focus-visible:ring-ring/50 active:scale-90",
        className,
      )}
    >
      {/* initial={false}: sahifa ochilganda allaqachon saralangan yurakcha "urmaydi" */}
      <AnimatePresence initial={false} mode="popLayout">
      <motion.span
        key={String(on)}
        initial={{ scale: on ? 0.5 : 0.85 }}
        animate={{ scale: on ? [0.5, 1.25, 1] : 1 }}
        exit={{ opacity: 0 }}
        transition={{ duration: on ? 0.38 : 0.15, ease: [0.2, 0, 0, 1] }}
        className="grid place-items-center"
      >
        <Heart
          className={`size-[19px] transition-colors ${on ? "fill-primary text-primary" : "text-foreground/70 group-hover/fav:text-primary"}`}
          strokeWidth={2.1}
        />
      </motion.span>
      </AnimatePresence>
      {/* qo'shilganda atrofga yoyiladigan halqa */}
      <AnimatePresence initial={false}>
        {on && (
          <motion.span
            key="ring"
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 rounded-full border-2 border-primary"
            initial={{ scale: 0.6, opacity: 0.8 }}
            animate={{ scale: 1.5, opacity: 0 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.5, ease: "easeOut" }}
          />
        )}
      </AnimatePresence>
    </button>
  );
}
