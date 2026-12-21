// EGASI: Ibrohim — ROADMAP.md, 5-vazifa
export default async function Page({ params }: PageProps<"/products/[id]">) {
  const { id } = await params;
  return <main className="p-8">Mahsulot #{id} (tez orada)</main>;
}
