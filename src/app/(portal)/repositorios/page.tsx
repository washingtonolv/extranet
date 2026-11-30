import Link from "next/link";
import { FolderOpen } from "lucide-react";
import { getRepositorios } from "@/lib/data";

export default async function Repositorios() {
  const repos = await getRepositorios();
  return (
    <div>
      <h1 className="mb-4 text-xl font-semibold text-brand">Repositórios</h1>
      <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
        {repos.map((r, k) => (
          <Link key={r.id} href={`/repositorios/${r.id}`} style={{ "--i": k } as React.CSSProperties} className="fade-up lift flex items-center gap-3 rounded-2xl bg-white p-5 shadow-sm">
            <FolderOpen className="text-amber-400" size={32} />
            <span className="font-medium">{r.nome}</span>
          </Link>
        ))}
      </div>
    </div>
  );
}
