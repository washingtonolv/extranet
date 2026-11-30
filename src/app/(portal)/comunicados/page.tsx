import { getComunicados } from "@/lib/data";

const fmt = (d: string) => new Date(d + "T12:00:00").toLocaleDateString("pt-BR");

export default async function Comunicados({ searchParams }: { searchParams: Promise<{ q?: string }> }) {
  const { q } = await searchParams;
  const termo = q?.trim().toLowerCase();
  const todos = await getComunicados();
  const lista = termo ? todos.filter((c) => `${c.titulo} ${c.corpo ?? ""}`.toLowerCase().includes(termo)) : todos;

  return (
    <div className="rounded-3xl bg-white p-6 shadow-sm">
      <h1 className="mb-4 text-xl font-semibold text-brand">Comunicados{termo ? ` · “${q}”` : ""}</h1>
      {lista.length === 0 && <p className="text-sm text-neutral-500">Nada encontrado.</p>}
      <ul className="divide-y divide-neutral-100">
        {lista.map((c, k) => (
          <li key={c.id} style={{ "--i": Math.min(k, 10) } as React.CSSProperties} className="fade-up py-3">
            <div className="flex items-baseline justify-between gap-4">
              <h2 className="font-medium">{c.titulo}</h2>
              <span className="text-sm text-neutral-400">{fmt(c.publicado_em)}</span>
            </div>
            <span className="mr-2 rounded bg-brand-soft px-2 py-0.5 text-xs text-brand-dark">{c.categoria}</span>
            {c.corpo && <p className="mt-1 text-sm text-neutral-600">{c.corpo}</p>}
          </li>
        ))}
      </ul>
    </div>
  );
}
