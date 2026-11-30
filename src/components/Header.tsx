import Link from "next/link";
import { Bell, LogOut, Search } from "lucide-react";
import { sair } from "@/app/actions";

const nav = [
  { href: "/", label: "Início" },
  { href: "/comunicados", label: "Comunicados" },
  { href: "/campanhas", label: "Campanhas" },
  { href: "/repositorios", label: "Repositórios" },
];

export default async function Header({ novos }: { novos: number }) {
  return (
    <header className="bg-ink text-white lg:hidden">
      <div className="flex items-center gap-6 px-6 py-3">
        <Link href="/" className="text-2xl font-semibold tracking-wide lg:hidden">
          extra<span className="text-brand">net</span>
        </Link>

        <form action="/comunicados" className="mx-auto flex w-full max-w-xl items-center rounded-full bg-white px-4 py-1.5 text-ink">
          <Search size={16} className="shrink-0 text-neutral-500" />
          <input name="q" placeholder="Buscar na extranet…" className="w-full bg-transparent px-2 text-sm outline-none" />
          <button className="press rounded-full bg-ink px-3 py-1 text-xs font-semibold text-white">Buscar</button>
        </form>

        <div className="flex items-center gap-3">
          <Link href="/comunicados" className="relative rounded-md bg-white p-2 text-ink" aria-label="Novidades">
            <Bell size={16} />
            {novos > 0 && (
              <span className="absolute -right-2 -top-2 rounded bg-red-600 px-1 text-[10px] font-bold text-white">{novos}</span>
            )}
          </Link>
          <form action={sair}>
            <button className="press flex items-center gap-1 rounded-md bg-white px-3 py-2 text-xs font-medium text-ink">
              <LogOut size={14} /> Sair
            </button>
          </form>
        </div>
      </div>
      <nav className="flex gap-6 px-6 pb-2 text-sm text-white/80 lg:hidden">
        {nav.map((n) => (
          <Link key={n.href} href={n.href} className="hover:text-brand">{n.label}</Link>
        ))}
      </nav>
    </header>
  );
}
