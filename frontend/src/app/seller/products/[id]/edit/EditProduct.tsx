// EGASI: Doniyor — mahsulotni yuklab, tahrirlash formasiga beradi
"use client";

import Link from "next/link";
import { useParams } from "next/navigation";
import { useEffect, useState } from "react";
import type { Product } from "@/lib/types";
import { errorMessage, getProduct } from "../../../_lib/data";
import { ProductForm } from "../../../_components/ProductForm";
import { ErrorBox, Spinner, linkButton } from "../../../_components/ui";

export function EditProduct() {
  const { id } = useParams<{ id: string }>();
  const [product, setProduct] = useState<Product | null>(null);
  const [error, setError] = useState("");

  useEffect(() => {
    getProduct(Number(id))
      .then(setProduct)
      .catch((e) => setError(errorMessage(e)));
  }, [id]);

  if (error) {
    return (
      <div className="space-y-4">
        <ErrorBox>{error}</ErrorBox>
        <Link href="/seller/products" className={linkButton("secondary")}>
          Mahsulotlarga qaytish
        </Link>
      </div>
    );
  }
  if (!product) return <Spinner />;
  return <ProductForm product={product} />;
}
