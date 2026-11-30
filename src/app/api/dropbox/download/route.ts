import { NextResponse } from "next/server";
import { assertDentro, dropboxConfigured, linkTemporario } from "@/lib/dropbox";
import { getRaiz } from "@/lib/data";

// GET /api/dropbox/download?tipo=&id=&arquivo=<id dropbox>  -> redireciona ao link temporário
export async function GET(req: Request) {
  const u = new URL(req.url);
  const tipo = u.searchParams.get("tipo") === "campanha" ? "campanha" : "repo";
  const id = u.searchParams.get("id") ?? "";
  const arquivo = u.searchParams.get("arquivo") ?? "";

  if (!dropboxConfigured) return NextResponse.json({ erro: "Dropbox não configurado" }, { status: 503 });
  const raiz = await getRaiz(tipo, id);
  if (!raiz || !arquivo) return NextResponse.json({ erro: "Não encontrado" }, { status: 404 });

  try {
    await assertDentro(raiz.folderId, arquivo);
    return NextResponse.redirect(await linkTemporario(arquivo));
  } catch (e) {
    return NextResponse.json({ erro: (e as Error).message }, { status: 403 });
  }
}
