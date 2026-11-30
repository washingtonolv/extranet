"use client";

import { useState, useSyncExternalStore } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  Archive, ChartNoAxesColumn, ChevronDown, Folder, Home, Info, LogOut, Megaphone, Monitor,
  PanelLeftClose, PanelLeftOpen, Search, ShieldCheck, Store, Video, type LucideIcon,
} from "lucide-react";
import { sair } from "@/app/actions";

type Item = { label: string; href: string; icon: LucideIcon; badge?: number };

// Itens do menu conforme o design. Os contadores são provisórios (dados de exemplo);
// as rotas ainda sem página própria apontam para as seções existentes.
const itens: Item[] = [
  { label: "Início", href: "/", icon: Home },
  { label: "Acontece no Varejo", href: "/comunicados", icon: Info, badge: 142 },
  { label: "Operações Lojas", href: "/repositorios/2", icon: ChartNoAxesColumn, badge: 48 },
  { label: "Vídeos Franquias", href: "/repositorios", icon: Video, badge: 19 },
  { label: "Incentivo Lojas", href: "/campanhas", icon: Store, badge: 4 },
  { label: "Marketing Franquias", href: "/repositorios/1", icon: Megaphone, badge: 992 },
  { label: "Ferramentas Operacionais", href: "/repositorios", icon: Archive },
  { label: "Atendimento Orientações", href: "/repositorios", icon: Folder },
  { label: "Fornecedores Homologados", href: "/repositorios", icon: Folder, badge: 6 },
  { label: "Trilha do Conhecimento", href: "/repositorios", icon: Monitor },
];

const CHAVE = "extranet:menu-recolhido";
const ouvintes = new Set<() => void>();
function assinar(f: () => void) {
  ouvintes.add(f);
  window.addEventListener("storage", f);
  return () => {
    ouvintes.delete(f);
    window.removeEventListener("storage", f);
  };
}

export default function Sidebar({ admin = false }: { admin?: boolean }) {
  const path = usePathname();
  const [busca, setBusca] = useState("");
  // Preferência guardada no navegador (lida sem causar descompasso na hidratação)
  const recolhido = useSyncExternalStore(assinar, () => localStorage.getItem(CHAVE) === "1", () => false);
  const alternar = () => {
    localStorage.setItem(CHAVE, recolhido ? "0" : "1");
    ouvintes.forEach((f) => f());
  };

  const todos = admin ? [...itens, { label: "Administração", href: "/admin/comunicados", icon: ShieldCheck }] : itens;
  const termo = busca.trim().toLowerCase();
  const lista = termo ? todos.filter((i) => i.label.toLowerCase().includes(termo)) : todos;
  // Só o primeiro item que bate com a rota fica ativo (vários itens compartilham /repositorios)
  const ativo = todos.find((i) => (i.href === "/" ? path === "/" : path === i.href || path.startsWith(i.href + "/")));

  return (
    <aside
      style={{ transitionTimingFunction: "var(--ease-in-out)" }}
      className={`hidden shrink-0 flex-col overflow-hidden border-r border-neutral-200 bg-white transition-[width] duration-[250ms] motion-reduce:duration-100 lg:flex ${recolhido ? "w-[76px]" : "w-72"}`}
    >
      {/* Topo escuro: nome + botão de recolher */}
      <div className={`flex h-[60px] shrink-0 items-center bg-ink text-white ${recolhido ? "justify-center" : "justify-between pl-6 pr-3"}`}>
        {!recolhido && <Link href="/" className="text-2xl font-medium">Extranet</Link>}
        <button
          onClick={alternar}
          aria-label={recolhido ? "Expandir menu" : "Recolher menu"}
          aria-expanded={!recolhido}
          title={recolhido ? "Expandir menu" : "Recolher menu"}
          className="press rounded-md p-2 text-white/80 hover:bg-white/10 hover:text-white"
        >
          {recolhido ? <PanelLeftOpen size={20} /> : <PanelLeftClose size={20} />}
        </button>
      </div>

      {/* Loja */}
      <button
        title="Loja 0109 - Centro Niterói"
        className={`press mt-5 flex items-center gap-3 rounded-lg py-1 text-left text-xs font-semibold text-brand ${recolhido ? "mx-auto" : "mx-5 px-1"}`}
      >
        <span className="h-9 w-9 shrink-0 rounded-full bg-neutral-300" />
        {!recolhido && (
          <>
            <span className="flex-1 truncate">Loja 0109 - Centro Niterói</span>
            <ChevronDown size={14} className="text-ink" />
          </>
        )}
      </button>

      {/* Busca: no modo recolhido vira um ícone que expande o menu */}
      {recolhido ? (
        <button onClick={alternar} aria-label="Buscar no menu" title="Buscar no menu" className="press mx-auto mt-5 rounded-full border border-neutral-300 p-2.5 text-neutral-600 hover:bg-neutral-100">
          <Search size={15} />
        </button>
      ) : (
        <label className="mx-5 mt-5 flex items-center gap-2 rounded-full border border-neutral-300 px-4 py-2 text-sm text-neutral-600">
          <Search size={15} />
          <input value={busca} onChange={(e) => setBusca(e.target.value)} placeholder="Encontrar menu" className="w-full bg-transparent outline-none placeholder:text-neutral-600" />
        </label>
      )}

      <hr className="mx-4 mt-5 border-neutral-200" />

      <nav className="flex-1 space-y-1 overflow-y-auto overflow-x-hidden px-3 py-4">
        {lista.map((i) => {
          const Icon = i.icon;
          return (
            <Link
              key={i.label}
              href={i.href}
              title={recolhido ? i.label : undefined}
              className={`press relative flex items-center rounded-lg py-2 text-sm font-semibold text-brand hover:bg-neutral-100 ${recolhido ? "justify-center px-0" : "gap-3 px-3"} ${ativo === i ? "bg-neutral-100 shadow-[inset_0_0_0_1px_rgba(0,0,0,0.08)]" : ""}`}
            >
              <Icon size={recolhido ? 20 : 16} className="shrink-0" />
              {!recolhido && <span className="flex-1 whitespace-nowrap">{i.label}</span>}
              {i.badge != null &&
                (recolhido ? (
                  <span className="absolute right-1 top-0.5 h-2.5 w-2.5 rounded-full bg-brand ring-2 ring-white" aria-label={`${i.badge} novos`} />
                ) : (
                  <span className="flex h-7 min-w-7 items-center justify-center rounded-full bg-brand px-1.5 text-xs font-bold text-white">{i.badge}</span>
                ))}
            </Link>
          );
        })}
        {lista.length === 0 && <p className="px-3 py-2 text-xs text-neutral-500">Nenhum menu encontrado.</p>}
      </nav>

      <form action={sair} className="mx-4 border-t border-neutral-200 py-3">
        <button
          title={recolhido ? "Sair" : undefined}
          className={`press flex w-full items-center rounded-lg py-2 text-sm font-semibold text-neutral-600 hover:bg-neutral-100 ${recolhido ? "justify-center" : "gap-3 px-3"}`}
        >
          <LogOut size={recolhido ? 20 : 16} /> {!recolhido && "Sair"}
        </button>
      </form>
    </aside>
  );
}
