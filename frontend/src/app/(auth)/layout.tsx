import { Suspense } from "react";
import { ShopHeader } from "@/components/ShopHeader";

export default function AuthLayout({ children }: { children: React.ReactNode }) {
  return (
    <>
      <Suspense fallback={<div className="ikat-stripe" aria-hidden="true" />}>
        <ShopHeader />
      </Suspense>
      {children}
    </>
  );
}
