"use client";

import { useEffect, useState } from "react";
import { ChevronRight, Download, File, Folder, Loader2 } from "lucide-react";

type Entrada = { tipo: "pasta" | "arquivo"; id: string; nome: string; tamanho?: number; modificado?: string };
type Crumb = { id: string | null; nome: string };

const tam = (b?: number) => (b == null ? "" : b > 1e6 ? `${(b / 1e6).toFixed(1)} MB` : `${Math.max(1, Math.round(b / 1e3))} KB`);

export default function FileExplorer({ tipo, id, nome }: { tipo: "repo" | "campanha"; id: string; nome: string }) {
  const [trilha, setTrilha] = useState<Crumb[]>([{ id: null, nome }]);
  const [dados, setDados] = useState<{ entradas: Entrada[]; configurado?: boolean; erro?: string } | null>(null);
  const atual = trilha[trilha.length - 1];

  useEffect(() => {
    let vivo = true;
    const q = new URLSearchParams({ tipo, id });
    if (atual.id) q.set("pasta", atual.id);
    fetch(`/api/dropbox/list?${q}`)
      .then((r) => r.json())
      .then((j) => vivo && setDados({ entradas: j.entradas ?? [], configurado: j.configurado, erro: j.erro }))
      .catch(() => vivo && setDados({ entradas: [], erro: "Falha ao carregar" }));
    return () => { vivo = false; };
  }, [tipo, id, atual.id]);

  const abrir = (p: Crumb[]) => { setDados(null); setTrilha(p); };

  return (
    <div className="rounded-3xl bg-white p-6 shadow-sm">
      <nav className="mb-4 flex flex-wrap items-center gap-1 text-sm">
        {trilha.map((c, k) => (
          <span key={k} className="flex items-center gap-1">
            {k > 0 && <ChevronRight size={14} className="text-neutral-400" />}
            <button onClick={() => abrir(trilha.slice(0, k + 1))} className={k === trilha.length - 1 ? "font-semibold text-brand" : "text-neutral-600 hover:text-brand"}>
              {c.nome}
            </button>
          </span>
        ))}
      </nav>

      {!dados ? (
        <p className="flex items-center gap-2 py-10 text-sm text-neutral-500"><Loader2 className="animate-spin" size={16} /> Carregando…</p>
      ) : dados.erro ? (
        <p className="py-10 text-sm text-red-600">{dados.erro}</p>
      ) : dados.configurado === false ? (
        <p className="py-10 text-sm text-neutral-500">Dropbox ainda não conectado. Configure as variáveis DROPBOX_* para listar os arquivos reais.</p>
      ) : dados.entradas.length === 0 ? (
        <p className="py-10 text-sm text-neutral-500">Pasta vazia.</p>
      ) : (
        <ul className="divide-y divide-neutral-100">
          {dados.entradas.map((e, k) => (
            <li key={e.id} style={{ "--i": Math.min(k, 12) } as React.CSSProperties} className="fade-up flex items-center gap-3 py-2.5 text-sm">
              {e.tipo === "pasta" ? (
                <button onClick={() => abrir([...trilha, { id: e.id, nome: e.nome }])} className="flex flex-1 items-center gap-3 text-left hover:text-brand">
                  <Folder size={20} className="text-amber-400" fill="currentColor" /> {e.nome}
                </button>
              ) : (
                <>
                  <span className="flex flex-1 items-center gap-3"><File size={20} className="text-sky-500" /> {e.nome}</span>
                  <span className="w-20 text-right text-neutral-400">{tam(e.tamanho)}</span>
                  <a href={`/api/dropbox/download?${new URLSearchParams({ tipo, id, arquivo: e.id })}`} className="press flex items-center gap-1 rounded-md bg-brand px-3 py-1 text-xs font-medium text-white hover:bg-brand-dark">
                    <Download size={13} /> Baixar
                  </a>
                </>
              )}
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
