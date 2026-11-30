import { notFound } from "next/navigation";
import FileExplorer from "@/components/FileExplorer";
import { getRepositorios } from "@/lib/data";

export default async function Repositorio({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const r = (await getRepositorios()).find((x) => x.id === id);
  if (!r) notFound();
  return (
    <div className="space-y-4">
      <h1 className="text-xl font-semibold text-brand">{r.nome}</h1>
      <FileExplorer tipo="repo" id={r.id} nome={r.nome} />
    </div>
  );
}
