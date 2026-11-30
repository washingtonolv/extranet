"use server";

import { redirect } from "next/navigation";
import { createClient, supabaseConfigured } from "@/lib/supabase/server";

export async function sair() {
  if (supabaseConfigured) await (await createClient()).auth.signOut();
  redirect("/login");
}
