// EGASI: Doniyor — ROADMAP.md, 6-vazifa
import { Suspense } from "react";
import { PageHeader, Spinner } from "../../../_components/ui";
import { EditProduct } from "./EditProduct";
import { SellerOnly } from "../../../_components/SellerShell";

export default function Page() {
  return (
    <>
      <PageHeader title="Mahsulotni tahrirlash" />
      <Suspense fallback={<Spinner />}>
        <SellerOnly>
          <EditProduct />
        </SellerOnly>
      </Suspense>
    </>
  );
}
