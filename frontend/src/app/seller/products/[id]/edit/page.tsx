import ProductForm from "../../ProductForm";

export const instant = false;

export default async function EditProductPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const productId = Number(id);
  if (!Number.isInteger(productId) || productId <= 0) {
    return <p className="error-box" role="alert">Mahsulot topilmadi.</p>;
  }
  return <ProductForm productId={productId} />;
}
