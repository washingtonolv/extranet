// Versão estática (GitHub Pages): sem login; ninguém é admin.
export type Perfil = { id: string; nome: string | null; role: "admin" | "editor" | "franquia"; demo?: boolean };
export async function getPerfil(): Promise<Perfil | null> {
  return null;
}
export const ehStaff = (_p: Perfil | null) => false;
export async function exigirStaff(): Promise<Perfil> {
  return { id: "demo", nome: "Demonstração", role: "admin", demo: true };
}
