import { NextResponse } from "next/server";
import { criarLinkUpload, dropboxConfigured } from "@/lib/dropbox";
import { ehStaff, getPerfil } from "@/lib/auth";

const IMAGEM = /\.(png|jpe?g|webp|gif)$/i;

// POST { nome } -> { link }: link temporário para o navegador enviar a arte direto ao Dropbox.
export async function POST(req: Request) {
  if (!ehStaff(await getPerfil())) return NextResponse.json({ erro: "Sem permissão" }, { status: 403 });
  if (!dropboxConfigured) return NextResponse.json({ erro: "Dropbox não configurado" }, { status: 503 });

  const { nome } = (await req.json().catch(() => ({}))) as { nome?: string };
  if (!nome || !IMAGEM.test(nome)) {
    return NextResponse.json({ erro: "Envie uma imagem PNG, JPG, WEBP ou GIF" }, { status: 400 });
  }
  try {
    return NextResponse.json({ link: await criarLinkUpload(nome) });
  } catch (e) {
    return NextResponse.json({ erro: (e as Error).message }, { status: 502 });
  }
}
