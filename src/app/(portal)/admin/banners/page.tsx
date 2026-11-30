import { ArrowDown, ArrowUp, Eye, EyeOff, Trash2 } from "lucide-react";
import AdminTabs from "@/components/AdminTabs";
import BannerUploader from "@/components/BannerUploader";
import { exigirStaff } from "@/lib/auth";
import { dropboxConfigured } from "@/lib/dropbox";
import { getBannersAdmin } from "@/lib/data";
import { alternarBanner, excluirBanner, moverBanner } from "../actions";

const mensagens: Record<string, { texto: string; ruim?: boolean }> = {
  criado: { texto: "Banner publicado na home." },
  editado: { texto: "Banner atualizado." },
  excluido: { texto: "Banner excluído (a arte também saiu do Dropbox)." },
  dados: { texto: "Informe um título.", ruim: true },
  link: { texto: "O link deve começar com / (página do portal) ou https://.", ruim: true },
  arquivo: { texto: "Não foi possível validar a imagem enviada ao Dropbox.", ruim: true },
  salvar: { texto: "Não foi possível salvar. Você tem permissão de editor?", ruim: true },
  excluir: { texto: "Não foi possível excluir.", ruim: true },
  demo: { texto: "Modo demonstração: configure Supabase e Dropbox para publicar de verdade.", ruim: true },
};

const botao = "press rounded-md p-2 text-neutral-500 hover:bg-neutral-100 hover:text-brand disabled:pointer-events-none disabled:opacity-30";

export default async function AdminBanners({ searchParams }: { searchParams: Promise<{ ok?: string; erro?: string }> }) {
  const perfil = await exigirStaff();
  const { ok, erro } = await searchParams;
  const banners = await getBannersAdmin();
  const aviso = mensagens[ok ?? erro ?? ""];

  return (
    <div className="space-y-5">
      <div>
        <h1 className="text-xl font-semibold text-brand">Administração · Banners</h1>
        <p className="text-sm text-neutral-500">Artes de campanhas e divulgações exibidas no carrossel da home, na ordem abaixo.</p>
      </div>
      <AdminTabs atual="/admin/banners" />

      {perfil.demo && (
        <p className="rounded-lg bg-amber-50 px-4 py-2 text-sm text-amber-800">Modo demonstração: nada é salvo até Supabase e Dropbox estarem configurados.</p>
      )}
      {!perfil.demo && !dropboxConfigured && (
        <p className="rounded-lg bg-amber-50 px-4 py-2 text-sm text-amber-800">Dropbox não configurado: o envio de arte fica indisponível.</p>
      )}
      {aviso && (
        <p role="status" className={`fade-up rounded-lg px-4 py-2 text-sm ${aviso.ruim ? "bg-red-50 text-red-700" : "bg-brand-soft text-brand-dark"}`}>{aviso.texto}</p>
      )}

      <div className="grid gap-5 lg:grid-cols-[minmax(0,2fr)_minmax(0,3fr)]">
        <BannerUploader />

        <section className="rounded-3xl bg-white p-6 shadow-sm">
          <h2 className="mb-3 font-semibold">No carrossel ({banners.length})</h2>
          <ul className="divide-y divide-neutral-100">
            {banners.map((b, k) => (
              <li key={b.id} className={`flex items-center gap-3 py-3 ${b.ativo === false ? "opacity-55" : ""}`}>
                <div className="aspect-[21/9] w-32 shrink-0 overflow-hidden rounded-lg bg-gradient-to-br from-brand-soft to-brand">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  {b.imagem_url && <img src={b.imagem_url} alt="" className="h-full w-full object-cover" />}
                </div>
                <div className="min-w-0 flex-1">
                  <p className="truncate text-sm font-medium">{b.titulo}</p>
                  <p className="truncate text-xs text-neutral-400">{b.link ?? "Sem link"}{b.ativo === false && " · oculto"}</p>
                </div>

                <form action={moverBanner}>
                  <input type="hidden" name="id" value={b.id} /><input type="hidden" name="dir" value="sobe" />
                  <button aria-label="Mover para cima" disabled={k === 0} className={botao}><ArrowUp size={16} /></button>
                </form>
                <form action={moverBanner}>
                  <input type="hidden" name="id" value={b.id} /><input type="hidden" name="dir" value="desce" />
                  <button aria-label="Mover para baixo" disabled={k === banners.length - 1} className={botao}><ArrowDown size={16} /></button>
                </form>
                <form action={alternarBanner}>
                  <input type="hidden" name="id" value={b.id} /><input type="hidden" name="ativo" value={b.ativo === false ? "1" : "0"} />
                  <button aria-label={b.ativo === false ? "Mostrar na home" : "Ocultar da home"} className={botao}>
                    {b.ativo === false ? <EyeOff size={16} /> : <Eye size={16} />}
                  </button>
                </form>
                <form action={excluirBanner}>
                  <input type="hidden" name="id" value={b.id} />
                  <button aria-label={`Excluir ${b.titulo}`} className="press rounded-md p-2 text-neutral-500 hover:bg-red-50 hover:text-red-600"><Trash2 size={16} /></button>
                </form>
              </li>
            ))}
            {banners.length === 0 && <li className="py-6 text-sm text-neutral-500">Nenhum banner ainda.</li>}
          </ul>
        </section>
      </div>
    </div>
  );
}
