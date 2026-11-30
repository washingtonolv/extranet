import "server-only";
import { redirect } from "next/navigation";
import { createClient, supabaseConfigured } from "@/lib/supabase/server";

export type Perfil = { id: string; nome: string | null; role: "admin" | "editor" | "franquia"; demo?: boolean };

/** Perfil do usuário logado. Sem Supabase configurado (dev local) vira admin de demonstração. */
export async function getPerfil(): Promise<Perfil | null> {
  if (!supabaseConfigured) return { id: "demo", nome: "Demonstração", role: "admin", demo: true };
  const supabase = await createClient();
  const { data: auth } = await supabase.auth.getUser();
  if (!auth.user) return null;
  const { data } = await supabase.from("profiles").select("id, nome, role").eq("id", auth.user.id).maybeSingle();
  return (data as Perfil | null) ?? { id: auth.user.id, nome: null, role: "franquia" };
}

export const ehStaff = (p: Perfil | null) => p?.role === "admin" || p?.role === "editor";

/** Garante admin/editor; quem não é volta para a home. */
export async function exigirStaff(): Promise<Perfil> {
  const p = await getPerfil();
  if (!p) redirect("/login");
  if (!ehStaff(p)) redirect("/");
  return p;
}
