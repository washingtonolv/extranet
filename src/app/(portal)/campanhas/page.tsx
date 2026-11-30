import Link from "next/link";
import { getCampanhas } from "@/lib/data";

const fmt = (d: string | null) => (d ? new Date(d + "T12:00:00").toLocaleDateString("pt-BR") : "—");

export default async function Campanhas() {
  const campanhas = await getCampanhas();
  return (
    <div>
      <h1 className="mb-4 text-xl font-semibold text-brand">Campanhas</h1>
      <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
        {campanhas.map((c, k) => (
          <Link key={c.id} href={`/campanhas/${c.id}`} style={{ "--i": k } as React.CSSProperties} className="fade-up lift overflow-hidden rounded-3xl bg-white shadow-sm">
            <div className="h-36 bg-gradient-to-br from-brand-soft to-brand">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              {c.capa_url && <img src={c.capa_url} alt="" className="h-full w-full object-cover" />}
            </div>
            <div className="p-4">
              <h2 className="font-semibold">{c.nome}</h2>
              <p className="mt-1 text-sm text-neutral-600">{c.descricao}</p>
              <p className="mt-2 text-xs text-neutral-400">{fmt(c.inicio)} a {fmt(c.fim)}</p>
            </div>
          </Link>
        ))}
      </div>
    </div>
  );
}
