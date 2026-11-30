import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";

async function entrar(formData: FormData) {
  "use server";
  const supabase = await createClient();
  const { error } = await supabase.auth.signInWithPassword({
    email: String(formData.get("email")),
    password: String(formData.get("senha")),
  });
  if (error) redirect("/login?erro=1");
  redirect("/");
}

export default async function Login({ searchParams }: { searchParams: Promise<{ erro?: string }> }) {
  const { erro } = await searchParams;
  return (
    <main className="flex flex-1 items-center justify-center bg-ink p-6">
      <form action={entrar} className="pop-in w-full max-w-sm space-y-4 rounded-3xl bg-white p-8 shadow-xl">
        <h1 className="text-center text-2xl font-semibold">extra<span className="text-brand">net</span></h1>
        <input name="email" type="email" required placeholder="E-mail" className="w-full rounded-lg border border-neutral-300 px-3 py-2 text-sm outline-none focus:border-brand" />
        <input name="senha" type="password" required placeholder="Senha" className="w-full rounded-lg border border-neutral-300 px-3 py-2 text-sm outline-none focus:border-brand" />
        {erro && <p className="text-sm text-red-600">E-mail ou senha inválidos.</p>}
        <button className="press w-full rounded-lg bg-brand py-2 text-sm font-semibold text-white hover:bg-brand-dark">Entrar</button>
      </form>
    </main>
  );
}
