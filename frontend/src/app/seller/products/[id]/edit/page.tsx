// EGASI: Doniyor — ROADMAP.md, 6-vazifa
export const instant = false;
export default async function Page({ params }: PageProps<"/seller/products/[id]/edit">) {
  const { id } = await params;
  return <main className="p-8">Mahsulot #{id} ni tahrirlash (tez orada)</main>;
}
