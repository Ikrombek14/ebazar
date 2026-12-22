import Link from "next/link";

/** Belgi: sumka ichida "e" (do'kon peshtoqidagi logodan). So'z: "e" asosiy rangda, "bazar" qizil. */
export function LogoMark({ className = "size-8" }: { className?: string }) {
  return (
    <svg viewBox="0 0 32 32" className={className} aria-hidden="true">
      <path d="M11 10V8.5a5 5 0 0 1 10 0V10" fill="none" stroke="currentColor" strokeWidth="2.6" strokeLinecap="round" />
      <rect x="4" y="9.5" width="24" height="20" rx="6" fill="currentColor" />
      <path
        d="M21.2 21.8a5.6 5.6 0 1 1 .9-4.2H11.4"
        fill="none"
        stroke="var(--background)"
        strokeWidth="2.6"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

export function Logo() {
  return (
    <Link
      href="/"
      aria-label="Ebazar"
      className="flex shrink-0 items-center gap-1.5 rounded-lg outline-none focus-visible:ring-3 focus-visible:ring-ring/50"
    >
      <LogoMark />
      <span className="font-heading text-[1.35rem] leading-none font-extrabold tracking-[-0.03em]">
        e<span className="text-primary">bazar</span>
      </span>
    </Link>
  );
}
