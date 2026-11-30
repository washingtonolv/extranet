import { NextResponse } from "next/server";
import { dropboxConfigured, linkTemporario } from "@/lib/dropbox";
import { createClient, supabaseConfigured } from "@/lib/supabase/server";

// Entrega a arte do banner: redireciona para um link temporário do Dropbox.
export async function GET(_req: Request, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  if (!supabaseConfigured || !dropboxConfigured) return new NextResponse(null, { status: 404 });

  const { data } = await (await createClient())
    .from("banners")
    .select("dropbox_file_id")
    .eq("id", id)
    .maybeSingle();
  if (!data?.dropbox_file_id) return new NextResponse(null, { status: 404 });

  try {
    const res = NextResponse.redirect(await linkTemporario(data.dropbox_file_id));
    // O link vale ~4h; guardar 50 min no navegador evita pedir a cada visita
    res.headers.set("Cache-Control", "private, max-age=3000");
    return res;
  } catch {
    return new NextResponse(null, { status: 502 });
  }
}
