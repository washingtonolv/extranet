import { notFound } from "next/navigation";
import FileExplorer from "@/components/FileExplorer";
import { getCampanhas } from "@/lib/data";

export default async function Campanha({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const c = (await getCampanhas()).find((x) => x.id === id);
  if (!c) notFound();
  return (
    <div className="space-y-4">
      <div>
        <h1 className="text-xl font-semibold text-brand">{c.nome}</h1>
        <p className="text-sm text-neutral-600">{c.descricao}</p>
      </div>
      <FileExplorer tipo="campanha" id={c.id} nome="Materiais" />
    </div>
  );
}
