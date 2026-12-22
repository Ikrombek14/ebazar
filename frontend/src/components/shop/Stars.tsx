import { Star } from "lucide-react";

/** Faqat ko'rinish: matnli qiymatni (masalan "4 / 5") yonidagi element beradi. */
export function Stars({ value, className = "size-4" }: { value: number; className?: string }) {
  return (
    <span className="inline-flex gap-0.5" aria-hidden="true">
      {[1, 2, 3, 4, 5].map((n) => (
        <Star key={n} className={`${className} ${n <= Math.round(value) ? "fill-mustard text-mustard" : "text-muted-foreground/40"}`} />
      ))}
    </span>
  );
}
