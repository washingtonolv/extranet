"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { exigirStaff } from "@/lib/auth";
import { createClient, supabaseConfigured } from "@/lib/supabase/server";
import { assertDentro, BANNERS_PATH, excluirArquivo, getMetadata } from "@/lib/dropbox";

const CAMINHOS = ["/", "/comunicados", "/admin/comunicados"];
const texto = (v: FormDataEntryValue | null) => String(v ?? "").trim();

export async function salvarComunicado(formData: FormData) {
  const perfil = await exigirStaff();
  const id = texto(formData.get("id"));
  const titulo = texto(formData.get("titulo"));
  const categoria = texto(formData.get("categoria")) || "Geral";
  const corpo = texto(formData.get("corpo")) || null;
  const publicado_em = texto(formData.get("publicado_em"));

  if (!titulo || titulo.length > 200 || !/^\d{4}-\d{2}-\d{2}$/.test(publicado_em)) {
    redirect(`/admin/comunicados?erro=dados${id ? `&editar=${id}` : ""}`);
  }
  if (!supabaseConfigured) redirect("/admin/comunicados?erro=demo");

  const supabase = await createClient();
  const { error } = id
    ? await supabase.from("comunicados").update({ titulo, categoria, corpo, publicado_em }).eq("id", id)
    : await supabase.from("comunicados").insert({ titulo, categoria, corpo, publicado_em, created_by: perfil.id });

  if (error) redirect("/admin/comunicados?erro=salvar");
  CAMINHOS.forEach((c) => revalidatePath(c));
  redirect(`/admin/comunicados?ok=${id ? "editado" : "criado"}`);
}

export async function excluirComunicado(formData: FormData) {
  await exigirStaff();
  const id = texto(formData.get("id"));
  if (!supabaseConfigured) redirect("/admin/comunicados?erro=demo");

  const { error } = await (await createClient()).from("comunicados").delete().eq("id", id);
  if (error) redirect("/admin/comunicados?erro=excluir");
  CAMINHOS.forEach((c) => revalidatePath(c));
  redirect("/admin/comunicados?ok=excluido");
}

// ---------- Banners (arte guardada no Dropbox) ----------
const IMAGEM = /\.(png|jpe?g|webp|gif)$/i;
const CAMINHOS_BANNER = ["/", "/admin/banners"];
const volta = (q: string): never => redirect(`/admin/banners?${q}`);

export async function criarBanner(formData: FormData) {
  await exigirStaff();
  const titulo = texto(formData.get("titulo"));
  const link = texto(formData.get("link")) || null;
  const arquivoId = texto(formData.get("dropbox_file_id"));

  if (!titulo || titulo.length > 200) volta("erro=dados");
  if (link && !/^(\/|https?:\/\/)/.test(link)) volta("erro=link");
  if (!supabaseConfigured) volta("erro=demo");
  if (!arquivoId.startsWith("id:")) volta("erro=arquivo");

  // Confere no Dropbox que o arquivo existe, é imagem e está na pasta de banners
  let valido = false;
  try {
    const meta = await getMetadata(arquivoId);
    if (meta.tipo === "arquivo" && IMAGEM.test(meta.nome)) {
      await assertDentro(BANNERS_PATH, arquivoId);
      valido = true;
    }
  } catch {}
  if (!valido) volta("erro=arquivo");

  const supabase = await createClient();
  const { data: ultimo } = await supabase.from("banners").select("ordem").order("ordem", { ascending: false }).limit(1);
  const ordem = (ultimo?.[0]?.ordem ?? 0) + 1;
  const { error } = await supabase.from("banners").insert({ titulo, link, dropbox_file_id: arquivoId, ordem, ativo: true });
  if (error) volta("erro=salvar");

  CAMINHOS_BANNER.forEach((c) => revalidatePath(c));
  volta("ok=criado");
}

export async function alternarBanner(formData: FormData) {
  await exigirStaff();
  if (!supabaseConfigured) volta("erro=demo");
  const id = texto(formData.get("id"));
  const ativo = texto(formData.get("ativo")) === "1";
  const { error } = await (await createClient()).from("banners").update({ ativo }).eq("id", id);
  if (error) volta("erro=salvar");
  CAMINHOS_BANNER.forEach((c) => revalidatePath(c));
  volta("ok=editado");
}

export async function moverBanner(formData: FormData) {
  await exigirStaff();
  if (!supabaseConfigured) volta("erro=demo");
  const id = texto(formData.get("id"));
  const dir = texto(formData.get("dir")) === "sobe" ? -1 : 1;

  const supabase = await createClient();
  const { data } = await supabase.from("banners").select("id, ordem").order("ordem");
  const ids = (data ?? []).map((b) => b.id as string);
  const i = ids.indexOf(id);
  const j = i + dir;
  if (i >= 0 && j >= 0 && j < ids.length) {
    // Reescreve a ordem 1..n já com a troca, evitando empates
    [ids[i], ids[j]] = [ids[j], ids[i]];
    await Promise.all(ids.map((bid, k) => supabase.from("banners").update({ ordem: k + 1 }).eq("id", bid)));
  }
  CAMINHOS_BANNER.forEach((c) => revalidatePath(c));
  volta("ok=editado");
}

export async function excluirBanner(formData: FormData) {
  await exigirStaff();
  if (!supabaseConfigured) volta("erro=demo");
  const id = texto(formData.get("id"));
  const supabase = await createClient();
  const { data } = await supabase.from("banners").select("dropbox_file_id").eq("id", id).maybeSingle();
  const { error } = await supabase.from("banners").delete().eq("id", id);
  if (error) volta("erro=excluir");
  // Remove a arte do Dropbox também, para não deixar arquivos órfãos (falha aqui não impede a exclusão)
  if (data?.dropbox_file_id) await excluirArquivo(data.dropbox_file_id).catch(() => {});
  CAMINHOS_BANNER.forEach((c) => revalidatePath(c));
  volta("ok=excluido");
}
