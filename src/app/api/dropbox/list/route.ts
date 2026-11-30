import { NextResponse } from "next/server";
import { assertDentro, dropboxConfigured, listarPasta } from "@/lib/dropbox";
import { getRaiz } from "@/lib/data";

// GET /api/dropbox/list?tipo=repo|campanha&id=<uuid>&pasta=<id dropbox opcional>
export async function GET(req: Request) {
  const u = new URL(req.url);
  const tipo = u.searchParams.get("tipo") === "campanha" ? "campanha" : "repo";
  const id = u.searchParams.get("id") ?? "";
  const pasta = u.searchParams.get("pasta");

  if (!dropboxConfigured) {
    return NextResponse.json({ configurado: false, entradas: [] });
  }
  const raiz = await getRaiz(tipo, id);
  if (!raiz) return NextResponse.json({ erro: "Repositório não encontrado" }, { status: 404 });

  try {
    const alvo = pasta || raiz.folderId;
    await assertDentro(raiz.folderId, alvo);
    return NextResponse.json({ configurado: true, entradas: await listarPasta(alvo) });
  } catch (e) {
    return NextResponse.json({ erro: (e as Error).message }, { status: 403 });
  }
}
