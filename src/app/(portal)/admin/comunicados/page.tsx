import Link from "next/link";
import { Pencil, Trash2 } from "lucide-react";
import AdminTabs from "@/components/AdminTabs";
import { exigirStaff } from "@/lib/auth";
import { getComunicados } from "@/lib/data";
import { excluirComunicado, salvarComunicado } from "../actions";

const CATEGORIAS = ["Geral", "Campanhas", "Comercial", "Marketing", "Academia", "Eventos", "Operações"];
const fmt = (d: string) => new Date(d + "T12:00:00").toLocaleDateString("pt-BR");
const hoje = () => new Date().toLocaleDateString("sv-SE", { timeZone: "America/Sao_Paulo" });

const mensagens: Record<string, { texto: string; ruim?: boolean }> = {
  criado: { texto: "Comunicado publicado." },
  editado: { texto: "Comunicado atualizado." },
  excluido: { texto: "Comunicado excluído." },
  dados: { texto: "Confira o título e a data.", ruim: true },
  salvar: { texto: "Não foi possível salvar. Você tem permissão de editor?", ruim: true },
  excluir: { texto: "Não foi possível excluir.", ruim: true },
  demo: { texto: "Modo demonstração: configure o Supabase para publicar de verdade.", ruim: true },
};

const campo = "w-full rounded-lg border border-neutral-300 px-3 py-2 text-sm outline-none transition-colors focus:border-brand";

export default async function AdminComunicados({
  searchParams,
}: {
  searchParams: Promise<{ editar?: string; ok?: string; erro?: string }>;
}) {
  const perfil = await exigirStaff();
  const { editar, ok, erro } = await searchParams;
  const lista = await getComunicados();
  const atual = lista.find((c) => c.id === editar);
  const aviso = mensagens[ok ?? erro ?? ""];

  return (
    <div className="space-y-5">
      <div>
        <h1 className="text-xl font-semibold text-brand">Administração · Comunicados</h1>
        <p className="text-sm text-neutral-500">Publique avisos e notícias internas. Aparecem na home e em Comunicados.</p>
      </div>

      <AdminTabs atual="/admin/comunicados" />

      {perfil.demo && (
        <p className="rounded-lg bg-amber-50 px-4 py-2 text-sm text-amber-800">
          Modo demonstração: o formulário funciona, mas nada é salvo até o Supabase estar configurado.
        </p>
      )}
      {aviso && (
        <p role="status" className={`fade-up rounded-lg px-4 py-2 text-sm ${aviso.ruim ? "bg-red-50 text-red-700" : "bg-brand-soft text-brand-dark"}`}>
          {aviso.texto}
        </p>
      )}

      <div className="grid gap-5 lg:grid-cols-[minmax(0,2fr)_minmax(0,3fr)]">
        {/* key força o formulário a recarregar os valores ao trocar de comunicado */}
        <form key={atual?.id ?? "novo"} action={salvarComunicado} className="space-y-3 rounded-3xl bg-white p-6 shadow-sm">
          <h2 className="font-semibold">{atual ? "Editar comunicado" : "Novo comunicado"}</h2>
          {atual && <input type="hidden" name="id" value={atual.id} />}

          <label className="block text-sm">
            <span className="mb-1 block font-medium">Título</span>
            <input name="titulo" required maxLength={200} defaultValue={atual?.titulo} className={campo} />
          </label>

          <div className="grid grid-cols-2 gap-3">
            <label className="block text-sm">
              <span className="mb-1 block font-medium">Categoria</span>
              <input name="categoria" list="categorias" defaultValue={atual?.categoria ?? "Geral"} className={campo} />
              <datalist id="categorias">{CATEGORIAS.map((c) => <option key={c} value={c} />)}</datalist>
            </label>
            <label className="block text-sm">
              <span className="mb-1 block font-medium">Data de publicação</span>
              <input name="publicado_em" type="date" required defaultValue={atual?.publicado_em ?? hoje()} className={campo} />
            </label>
          </div>

          <label className="block text-sm">
            <span className="mb-1 block font-medium">Texto</span>
            <textarea name="corpo" rows={6} defaultValue={atual?.corpo ?? ""} className={campo} />
          </label>

          <div className="flex items-center gap-3 pt-1">
            <button className="press rounded-lg bg-brand px-5 py-2 text-sm font-semibold text-white hover:bg-brand-dark">
              {atual ? "Salvar alterações" : "Publicar"}
            </button>
            {atual && <Link href="/admin/comunicados" className="text-sm text-neutral-500 hover:text-brand">Cancelar</Link>}
          </div>
        </form>

        <section className="rounded-3xl bg-white p-6 shadow-sm">
          <h2 className="mb-3 font-semibold">Publicados ({lista.length})</h2>
          <ul className="divide-y divide-neutral-100">
            {lista.map((c) => (
              <li key={c.id} className={`flex items-center gap-3 py-3 ${c.id === atual?.id ? "bg-brand-soft/40" : ""}`}>
                <div className="min-w-0 flex-1">
                  <p className="truncate text-sm font-medium">{c.titulo}</p>
                  <p className="text-xs text-neutral-400">{fmt(c.publicado_em)} · {c.categoria}</p>
                </div>
                <Link href={`/admin/comunicados?editar=${c.id}`} aria-label={`Editar ${c.titulo}`} className="press rounded-md p-2 text-neutral-500 hover:bg-neutral-100 hover:text-brand">
                  <Pencil size={16} />
                </Link>
                <form action={excluirComunicado}>
                  <input type="hidden" name="id" value={c.id} />
                  <button aria-label={`Excluir ${c.titulo}`} className="press rounded-md p-2 text-neutral-500 hover:bg-red-50 hover:text-red-600">
                    <Trash2 size={16} />
                  </button>
                </form>
              </li>
            ))}
            {lista.length === 0 && <li className="py-6 text-sm text-neutral-500">Nenhum comunicado ainda.</li>}
          </ul>
        </section>
      </div>
    </div>
  );
}
