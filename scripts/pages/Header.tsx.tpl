import Link from "next/link";

const nav = [
  { href: "/", label: "Início" },
  { href: "/comunicados", label: "Comunicados" },
  { href: "/campanhas", label: "Campanhas" },
  { href: "/repositorios", label: "Repositórios" },
];

// Versão estática: só a navegação para telas pequenas (no desktop o menu lateral cobre tudo).
export default async function Header(_props: { novos: number }) {
  return (
    <header className="bg-ink text-white lg:hidden">
      <div className="flex items-center gap-6 px-6 py-3">
        <Link href="/" className="text-2xl font-semibold tracking-wide">extra<span className="text-brand">net</span></Link>
      </div>
      <nav className="flex gap-6 px-6 pb-2 text-sm text-white/80">
        {nav.map((n) => <Link key={n.href} href={n.href} className="hover:text-brand">{n.label}</Link>)}
      </nav>
    </header>
  );
}
