import Link from "next/link";

const abas = [
  { href: "/admin/comunicados", label: "Comunicados" },
  { href: "/admin/banners", label: "Banners" },
];

export default function AdminTabs({ atual }: { atual: string }) {
  return (
    <nav className="flex gap-1 border-b border-neutral-200">
      {abas.map((a) => (
        <Link
          key={a.href}
          href={a.href}
          className={`-mb-px border-b-2 px-4 py-2 text-sm font-medium transition-colors ${atual === a.href ? "border-brand text-brand" : "border-transparent text-neutral-500 hover:text-ink"}`}
        >
          {a.label}
        </Link>
      ))}
    </nav>
  );
}
