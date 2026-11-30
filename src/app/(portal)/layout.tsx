import Header from "@/components/Header";
import Sidebar from "@/components/Sidebar";
import { ehStaff, getPerfil } from "@/lib/auth";
import { getComunicados } from "@/lib/data";

export default async function PortalLayout({ children }: { children: React.ReactNode }) {
  const [recentes, perfil] = await Promise.all([getComunicados(10), getPerfil()]);
  return (
    <div className="flex min-h-screen">
      <Sidebar admin={ehStaff(perfil)} />
      <div className="flex min-w-0 flex-1 flex-col">
        <Header novos={recentes.length} />
        <main className="w-full flex-1 px-6 py-6">{children}</main>
        <footer className="py-4 text-center text-xs text-neutral-500">© ExtraNet. Todos os direitos reservados.</footer>
      </div>
    </div>
  );
}
