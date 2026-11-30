import { createClient, supabaseConfigured } from "@/lib/supabase/server";

export type Banner = {
  id: string; titulo: string; imagem_url: string | null; link: string | null;
  ordem?: number; ativo?: boolean; dropbox_file_id?: string | null;
};
export type Comunicado = { id: string; titulo: string; corpo: string | null; categoria: string; publicado_em: string };
export type Evento = { id: string; titulo: string; data: string; descricao: string | null };
export type Campanha = {
  id: string; nome: string; descricao: string | null; capa_url: string | null;
  inicio: string | null; fim: string | null; dropbox_folder_id: string | null;
};
export type Repositorio = { id: string; nome: string; icone: string; dropbox_folder_id: string };

// Dados de demonstração: usados enquanto o Supabase não estiver configurado.
const demo = {
  banners: [
    { id: "1", titulo: "Campanha em destaque", imagem_url: "", link: "/campanhas" },
    { id: "2", titulo: "Novos materiais de loja", imagem_url: "", link: "/repositorios" },
    { id: "3", titulo: "Treinamento de produto", imagem_url: "", link: "/comunicados" },
  ] as Banner[],
  comunicados: [
    { id: "1", titulo: "Campanha | Kit de Natal - Cashback", corpo: "Regras e materiais da campanha de Natal.", categoria: "Campanhas", publicado_em: "2026-11-27" },
    { id: "2", titulo: "Guia de Estratégia Comercial Sell in - Ciclo 19", corpo: null, categoria: "Comercial", publicado_em: "2026-11-26" },
    { id: "3", titulo: "One Page - Direcional de Estratégia Campanha 15", corpo: null, categoria: "Marketing", publicado_em: "2026-11-26" },
    { id: "4", titulo: "Treinamento de Marca e Produto", corpo: null, categoria: "Academia", publicado_em: "2026-11-26" },
    { id: "5", titulo: "Live | Ferramenta de Resultados", corpo: null, categoria: "Eventos", publicado_em: "2026-11-23" },
    { id: "6", titulo: "Prévia Campanha de Incentivo", corpo: null, categoria: "Campanhas", publicado_em: "2026-11-19" },
  ] as Comunicado[],
  eventos: [
    { id: "1", titulo: "Live | Ferramenta de Resultados", data: "2026-11-16", descricao: null },
    { id: "2", titulo: "Início da campanha de Natal", data: "2026-11-30", descricao: null },
  ] as Evento[],
  campanhas: [
    { id: "1", nome: "Kit de Natal", descricao: "Materiais, tabelas e artes da campanha.", capa_url: null, inicio: "2026-11-16", fim: "2026-12-30", dropbox_folder_id: null },
    { id: "2", nome: "Cabelos em Destaque", descricao: "Lançamento de 110 kits exclusivos.", capa_url: null, inicio: "2026-11-16", fim: "2026-11-30", dropbox_folder_id: null },
  ] as Campanha[],
  repositorios: [
    { id: "1", nome: "Marketing", icone: "megaphone", dropbox_folder_id: "" },
    { id: "2", nome: "Operações Lojas", icone: "store", dropbox_folder_id: "" },
  ] as Repositorio[],
};

async function listar<T>(tabela: keyof typeof demo, ordem: string, asc = true, limite?: number): Promise<T[]> {
  if (!supabaseConfigured) return demo[tabela] as T[];
  const supabase = await createClient();
  let q = supabase.from(tabela).select("*").order(ordem, { ascending: asc });
  if (limite) q = q.limit(limite);
  const { data, error } = await q;
  if (error) throw new Error(`${tabela}: ${error.message}`);
  return (data ?? []) as T[];
}

// Arte guardada no Dropbox é servida por /api/banners/<id>/imagem (link temporário)
const comUrl = (b: Banner): Banner => ({
  ...b,
  imagem_url: b.dropbox_file_id ? `/api/banners/${b.id}/imagem` : b.imagem_url,
});

/** Banners ativos, na ordem de exibição (home). */
export async function getBanners(): Promise<Banner[]> {
  return (await getBannersAdmin()).filter((b) => b.ativo !== false);
}

/** Todos os banners, inclusive inativos (painel admin). */
export async function getBannersAdmin(): Promise<Banner[]> {
  return (await listar<Banner>("banners", "ordem")).map(comUrl);
}
export const getComunicados = (limite?: number) => listar<Comunicado>("comunicados", "publicado_em", false, limite);
export const getEventos = () => listar<Evento>("eventos", "data");
export const getCampanhas = () => listar<Campanha>("campanhas", "inicio", false);
export const getRepositorios = () => listar<Repositorio>("repositorios", "ordem");

/** Pasta raiz liberada para o usuário: um repositório ou uma campanha. */
export async function getRaiz(tipo: "repo" | "campanha", id: string): Promise<{ nome: string; folderId: string } | null> {
  if (!supabaseConfigured) {
    const r = demo.repositorios.find((x) => x.id === id) ?? demo.campanhas.find((x) => x.id === id);
    return r ? { nome: "nome" in r ? r.nome : "", folderId: "" } : null;
  }
  const supabase = await createClient();
  const { data } = await supabase
    .from(tipo === "repo" ? "repositorios" : "campanhas")
    .select("nome, dropbox_folder_id")
    .eq("id", id)
    .maybeSingle();
  return data?.dropbox_folder_id ? { nome: data.nome, folderId: data.dropbox_folder_id } : null;
}
