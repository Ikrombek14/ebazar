// EGASI: Doniyor — ROADMAP.md, 6-vazifa
import { ProductForm } from "../../_components/ProductForm";
import { PageHeader } from "../../_components/ui";
import { SellerOnly } from "../../_components/SellerShell";

export default function Page() {
  return (
    <>
      <PageHeader title="Yangi mahsulot" />
      <SellerOnly>
        <ProductForm />
      </SellerOnly>
    </>
  );
}
