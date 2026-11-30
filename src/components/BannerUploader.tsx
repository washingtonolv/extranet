"use client";

import { useRef, useState } from "react";
import { ImagePlus, Loader2 } from "lucide-react";
import { criarBanner } from "@/app/(portal)/admin/actions";

const MAX_MB = 15;
const campo = "w-full rounded-lg border border-neutral-300 px-3 py-2 text-sm outline-none transition-colors focus:border-brand";

// A arte vai direto do navegador para o Dropbox (link temporário emitido pelo servidor);
// só o ID do arquivo volta para o servidor, que valida e cria o banner.
export default function BannerUploader() {
  const form = useRef<HTMLFormElement>(null);
  const idArquivo = useRef<HTMLInputElement>(null);
  const [arquivo, setArquivo] = useState<File | null>(null);
  const [previa, setPrevia] = useState<string | null>(null);
  const [enviando, setEnviando] = useState(false);
  const [erro, setErro] = useState<string | null>(null);

  function escolher(f: File | undefined) {
    setErro(null);
    if (previa) URL.revokeObjectURL(previa);
    if (!f) { setArquivo(null); setPrevia(null); return; }
    if (!/\.(png|jpe?g|webp|gif)$/i.test(f.name)) { setErro("Use PNG, JPG, WEBP ou GIF."); return; }
    if (f.size > MAX_MB * 1024 * 1024) { setErro(`Arquivo acima de ${MAX_MB} MB.`); return; }
    setArquivo(f);
    setPrevia(URL.createObjectURL(f));
  }

  async function aoEnviar(e: React.FormEvent<HTMLFormElement>) {
    if (idArquivo.current?.value) return; // arte já enviada: segue para a server action
    e.preventDefault();
    if (!arquivo) { setErro("Escolha a imagem do banner."); return; }

    setEnviando(true);
    setErro(null);
    try {
      const r = await fetch("/api/admin/banner-upload", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ nome: arquivo.name }),
      });
      const j = await r.json();
      if (!r.ok) throw new Error(j.erro ?? "Não foi possível iniciar o envio");

      const up = await fetch(j.link, { method: "POST", headers: { "Content-Type": "application/octet-stream" }, body: arquivo });
      if (!up.ok) throw new Error("O Dropbox recusou o envio da imagem");
      const meta = await up.json();

      idArquivo.current!.value = meta.id;
      form.current?.requestSubmit();
    } catch (err) {
      setErro((err as Error).message);
      setEnviando(false);
    }
  }

  return (
    <form ref={form} action={criarBanner} onSubmit={aoEnviar} className="space-y-3 rounded-3xl bg-white p-6 shadow-sm">
      <h2 className="font-semibold">Novo banner</h2>
      <input ref={idArquivo} type="hidden" name="dropbox_file_id" />

      <label className="block cursor-pointer">
        <span className="mb-1 block text-sm font-medium">Arte</span>
        <div className="flex aspect-[21/9] items-center justify-center overflow-hidden rounded-xl border-2 border-dashed border-neutral-300 bg-neutral-50 text-neutral-500 transition-colors hover:border-brand hover:text-brand">
          {previa ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img src={previa} alt="Prévia do banner" className="h-full w-full object-cover" />
          ) : (
            <span className="flex flex-col items-center gap-1 text-sm"><ImagePlus size={28} /> Clique para escolher a imagem</span>
          )}
        </div>
        <input type="file" accept="image/png,image/jpeg,image/webp,image/gif" className="sr-only" onChange={(e) => escolher(e.target.files?.[0])} />
        <span className="mt-1 block text-xs text-neutral-400">Sugestão: 1920×800 px (proporção ampla), até {MAX_MB} MB.</span>
      </label>

      <label className="block text-sm">
        <span className="mb-1 block font-medium">Título (acessibilidade e identificação)</span>
        <input name="titulo" required maxLength={200} className={campo} />
      </label>
      <label className="block text-sm">
        <span className="mb-1 block font-medium">Link ao clicar (opcional)</span>
        <input name="link" placeholder="/campanhas ou https://…" className={campo} />
      </label>

      {erro && <p role="alert" className="text-sm text-red-600">{erro}</p>}

      <button disabled={enviando} className="press flex items-center gap-2 rounded-lg bg-brand px-5 py-2 text-sm font-semibold text-white hover:bg-brand-dark disabled:opacity-60">
        {enviando && <Loader2 size={15} className="animate-spin" />}
        {enviando ? "Enviando arte…" : "Publicar banner"}
      </button>
    </form>
  );
}
