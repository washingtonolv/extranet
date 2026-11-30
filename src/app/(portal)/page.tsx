import Link from "next/link";
import { Megaphone, Store, FolderOpen } from "lucide-react";
import BannerCarousel from "@/components/BannerCarousel";
import Calendar from "@/components/Calendar";
import { getBanners, getComunicados, getEventos, getRepositorios } from "@/lib/data";

const icones = { megaphone: Megaphone, store: Store, folder: FolderOpen } as const;
const fmt = (d: string) => new Date(d + "T12:00:00").toLocaleDateString("pt-BR");

export default async function Home() {
  const [banners, comunicados, eventos, repos] = await Promise.all([
    getBanners(), getComunicados(8), getEventos(), getRepositorios(),
  ]);

  return (
    <div className="space-y-5">
      <BannerCarousel banners={banners} />

      <div className="grid gap-5 lg:grid-cols-[minmax(0,3fr)_minmax(0,2fr)]">
        <section id="calendario" className="min-h-[380px] scroll-mt-4 overflow-hidden rounded-3xl bg-white shadow-sm">
          <Calendar eventos={eventos} />
        </section>

        <section className="min-h-[380px] rounded-3xl bg-white p-5 shadow-sm">
          <h2 className="border-b border-brand pb-3 text-center text-lg font-medium text-brand">Comunicados</h2>
          <ul>
            {comunicados.map((c, k) => (
              <li key={c.id} style={{ "--i": k } as React.CSSProperties} className="fade-up flex justify-between gap-4 py-2.5 text-sm">
                <Link href="/comunicados" className="font-medium hover:text-brand">{c.titulo}</Link>
                <span className="shrink-0 text-neutral-400">{fmt(c.publicado_em)}</span>
              </li>
            ))}
          </ul>
        </section>
      </div>

      <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
        <aside className="contents">
          {repos.map((r, k) => {
            const Icone = icones[r.icone as keyof typeof icones] ?? FolderOpen;
            return (
              <Link key={r.id} href={`/repositorios/${r.id}`} className={`fade-up press flex h-[88px] flex-col items-center justify-center gap-1 rounded-2xl text-sm font-semibold text-white shadow-md hover:brightness-95 ${k % 2 ? "bg-teal-500" : "bg-brand"}`}>
                <Icone size={26} /> {r.nome}
              </Link>
            );
          })}
        </aside>
      </div>
    </div>
  );
}
