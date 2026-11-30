import "server-only";

// Integração com o Dropbox via API HTTP (sem SDK). Os arquivos nunca passam pelo Supabase:
// o portal lista pastas e entrega links temporários de download direto do Dropbox.
// As pastas são referenciadas por ID ("id:..."), então mover/renomear no Dropbox não quebra nada.

export type DropboxEntry = {
  tipo: "pasta" | "arquivo";
  id: string;
  nome: string;
  caminho: string; // path_lower, só para validação/exibição
  tamanho?: number;
  modificado?: string;
};

export const dropboxConfigured = Boolean(
  process.env.DROPBOX_APP_KEY && process.env.DROPBOX_APP_SECRET && process.env.DROPBOX_REFRESH_TOKEN,
);

let cached: { token: string; expira: number } | null = null;

async function accessToken(): Promise<string> {
  if (cached && cached.expira > Date.now() + 60_000) return cached.token;
  const res = await fetch("https://api.dropboxapi.com/oauth2/token", {
    method: "POST",
    headers: { "Content-Type": "application/x-www-form-urlencoded" },
    body: new URLSearchParams({
      grant_type: "refresh_token",
      refresh_token: process.env.DROPBOX_REFRESH_TOKEN!,
      client_id: process.env.DROPBOX_APP_KEY!,
      client_secret: process.env.DROPBOX_APP_SECRET!,
    }),
  });
  if (!res.ok) throw new Error(`Dropbox auth falhou (${res.status})`);
  const json = await res.json();
  cached = { token: json.access_token, expira: Date.now() + json.expires_in * 1000 };
  return cached.token;
}

async function rpc<T>(endpoint: string, body: unknown): Promise<T> {
  const headers: Record<string, string> = {
    Authorization: `Bearer ${await accessToken()}`,
    "Content-Type": "application/json",
  };
  if (process.env.DROPBOX_ROOT_NAMESPACE_ID) {
    headers["Dropbox-API-Path-Root"] = JSON.stringify({
      ".tag": "root",
      root: process.env.DROPBOX_ROOT_NAMESPACE_ID,
    });
  }
  const res = await fetch(`https://api.dropboxapi.com/2/${endpoint}`, {
    method: "POST",
    headers,
    body: JSON.stringify(body),
    cache: "no-store",
  });
  if (!res.ok) throw new Error(`Dropbox ${endpoint} falhou (${res.status}): ${await res.text()}`);
  return res.json();
}

type RawEntry = {
  ".tag": "folder" | "file";
  id: string;
  name: string;
  path_lower?: string;
  size?: number;
  server_modified?: string;
};

const mapEntry = (e: RawEntry): DropboxEntry => ({
  tipo: e[".tag"] === "folder" ? "pasta" : "arquivo",
  id: e.id,
  nome: e.name,
  caminho: e.path_lower ?? "",
  tamanho: e.size,
  modificado: e.server_modified,
});

export const getMetadata = async (id: string) =>
  mapEntry(await rpc<RawEntry>("files/get_metadata", { path: id }));

/** Garante que `id` está dentro (ou é) a pasta raiz liberada `rootId`. */
export async function assertDentro(rootId: string, id: string) {
  if (rootId === id) return;
  const [root, alvo] = await Promise.all([getMetadata(rootId), getMetadata(id)]);
  const base = root.caminho.endsWith("/") ? root.caminho : root.caminho + "/";
  if (!(alvo.caminho + "/").startsWith(base)) throw new Error("Fora da pasta autorizada");
}

export async function listarPasta(id: string): Promise<DropboxEntry[]> {
  let res = await rpc<{ entries: RawEntry[]; cursor: string; has_more: boolean }>(
    "files/list_folder",
    { path: id, limit: 500 },
  );
  const todos = [...res.entries];
  while (res.has_more) {
    res = await rpc("files/list_folder/continue", { cursor: res.cursor });
    todos.push(...res.entries);
  }
  return todos
    .map(mapEntry)
    .sort((a, b) => (a.tipo === b.tipo ? a.nome.localeCompare(b.nome, "pt-BR") : a.tipo === "pasta" ? -1 : 1));
}

/** Link direto de download válido por ~4h, servido pelo próprio Dropbox. */
export async function linkTemporario(id: string): Promise<string> {
  const r = await rpc<{ link: string }>("files/get_temporary_link", { path: id });
  return r.link;
}

/** Pasta do Dropbox onde ficam as artes dos banners (precisa existir ou será criada no 1º upload). */
export const BANNERS_PATH = process.env.DROPBOX_BANNERS_PATH || "/ExtraNet/Banners";

/**
 * Link temporário para o NAVEGADOR enviar a imagem direto ao Dropbox.
 * O arquivo não passa pelo servidor (sem limite de 4,5 MB da Vercel). Exige o escopo files.content.write.
 */
export async function criarLinkUpload(nomeArquivo: string): Promise<string> {
  const limpo = nomeArquivo.replace(/[^\w.\-]+/g, "_").slice(-80) || "banner";
  const r = await rpc<{ link: string }>("files/get_temporary_upload_link", {
    commit_info: { path: `${BANNERS_PATH}/${Date.now()}-${limpo}`, mode: "add", autorename: true, mute: true },
    duration: 3600,
  });
  return r.link;
}

export async function excluirArquivo(id: string) {
  await rpc("files/delete_v2", { path: id });
}

/** Metadados por ID ou caminho (para validar o arquivo enviado). */
export const metadadosDe = getMetadata;
