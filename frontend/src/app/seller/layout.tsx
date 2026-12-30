import { Suspense } from "react";
import { ShopHeader } from "@/components/ShopHeader";

export default function SellerLayout({ children }: { children: React.ReactNode }) {
  return (
    <>
      <Suspense fallback={<div className="ikat-stripe" aria-hidden="true" />}>
        <ShopHeader />
      </Suspense>
      <main className="mx-auto max-w-5xl flex-1 px-4 sm:px-6 py-8 w-full">{children}</main>
    </>
  );
}
