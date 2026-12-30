import { Suspense } from "react";
import { ShopHeader } from "@/components/ShopHeader";

export default function ShopLayout({ children }: { children: React.ReactNode }) {
  return (
    <>
      <Suspense fallback={<div className="ikat-stripe" aria-hidden="true" />}>
        <ShopHeader />
      </Suspense>
      <main className="mx-auto w-full max-w-6xl flex-1 px-4 sm:px-6 py-8">{children}</main>
      <footer className="border-t border-[var(--line)] py-5 text-sm text-[var(--muted)]">
        <div className="mx-auto max-w-6xl px-4 sm:px-6 flex flex-wrap gap-3 justify-between">
          <span>Ebazar · mahsulotlar bazadan, narxlar so&apos;mda</span>
          <span>To&apos;lov: naqd / sandbox rejim</span>
        </div>
      </footer>
    </>
  );
}
