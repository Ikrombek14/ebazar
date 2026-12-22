// Bayroqlar SVG: Windows emoji bayroqlarni "UZ" harflari qilib ko'rsatadi, shuning uchun rasm o'zimizda.
import type { Lang } from "@/lib/i18n";

function Uz() {
  return (
    <svg viewBox="0 0 20 20" preserveAspectRatio="xMidYMid slice" className="block size-full" aria-hidden="true">
      <rect width="20" height="6.6" fill="#1eb4e6" />
      <rect y="6.6" width="20" height="6.8" fill="#fff" />
      <rect y="13.4" width="20" height="6.6" fill="#1eb53a" />
      <rect y="6.3" width="20" height="0.6" fill="#ce1126" />
      <rect y="13.1" width="20" height="0.6" fill="#ce1126" />
      <circle cx="5" cy="3.3" r="2.1" fill="#fff" />
      <circle cx="5.8" cy="3.3" r="1.85" fill="#1eb4e6" />
    </svg>
  );
}

function Ru() {
  return (
    <svg viewBox="0 0 20 20" preserveAspectRatio="xMidYMid slice" className="block size-full" aria-hidden="true">
      <rect width="20" height="6.67" fill="#fff" />
      <rect y="6.67" width="20" height="6.67" fill="#1c57a7" />
      <rect y="13.33" width="20" height="6.67" fill="#d52b1e" />
    </svg>
  );
}

function Gb() {
  return (
    <svg viewBox="0 0 20 20" preserveAspectRatio="xMidYMid slice" className="block size-full" aria-hidden="true">
      <rect width="20" height="20" fill="#012169" />
      <path d="M0 0 20 20M20 0 0 20" stroke="#fff" strokeWidth="4" />
      <path d="M0 0 20 20M20 0 0 20" stroke="#c8102e" strokeWidth="1.6" />
      <path d="M10 0v20M0 10h20" stroke="#fff" strokeWidth="6" />
      <path d="M10 0v20M0 10h20" stroke="#c8102e" strokeWidth="3.4" />
    </svg>
  );
}

const FLAGS: Record<Lang, () => React.JSX.Element> = { uz: Uz, ru: Ru, en: Gb };

/** Doira shaklidagi bayroq. */
export function Flag({ lang, className = "size-5" }: { lang: Lang; className?: string }) {
  const F = FLAGS[lang];
  return (
    <span className={`relative inline-block shrink-0 overflow-hidden rounded-full ring-1 ring-black/10 ${className}`}>
      <F />
    </span>
  );
}
