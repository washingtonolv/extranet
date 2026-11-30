// Prepara uma versão ESTÁTICA de demonstração para o GitHub Pages.
// Altera os arquivos do diretório atual: rode apenas no CI (ou numa cópia descartável).
import fs from "node:fs";
import path from "node:path";

if (process.env.PAGES_BUILD !== "1") {
  console.error("Defina PAGES_BUILD=1 (este script modifica o projeto; use só no CI ou numa cópia).");
  process.exit(1);
}

const repo = (process.env.GITHUB_REPOSITORY ?? "x/extranet").split("/")[1];
const base = process.env.PAGES_BASE_PATH ?? `/${repo}`;
const tpl = (n) => fs.readFileSync(path.join("scripts/pages", n), "utf8");
const put = (dest, text) => { fs.mkdirSync(path.dirname(dest), { recursive: true }); fs.writeFileSync(dest, text); };
const rm = (p) => fs.rmSync(p, { recursive: true, force: true });
const patch = (file, de, para) => {
  const s = fs.readFileSync(file, "utf8");
  if (!s.includes(de)) throw new Error(`Trecho não encontrado em ${file}: ${de}`);
  fs.writeFileSync(file, s.replace(de, para));
};

// 1) Partes que exigem servidor não existem na versão estática
["src/app/api", "src/app/login", "src/app/(portal)/admin", "src/proxy.ts", "src/components/BannerUploader.tsx", "src/components/AdminTabs.tsx"].forEach(rm);

// 2) Substitutos estáticos
put("src/app/actions.ts", tpl("actions.ts.tpl"));
put("src/lib/auth.ts", tpl("auth.ts.tpl"));
put("src/components/Header.tsx", tpl("Header.tsx.tpl"));
put("src/app/(portal)/comunicados/page.tsx", tpl("comunicados-page.tsx.tpl"));
put("next.config.ts", tpl("next.config.ts.tpl").replaceAll("__BASE__", base));
put("public/demo-list.json", tpl("demo-list.json"));
put("public/.nojekyll", "");

// 3) Explorador de arquivos lê uma lista de exemplo e não baixa nada
const fe = "src/components/FileExplorer.tsx";
patch(fe, "`/api/dropbox/list?${q}`", '`${process.env.NEXT_PUBLIC_BASE_PATH ?? ""}/demo-list.json`');
patch(fe, "/api/dropbox/download?", "#demo-sem-download?");

// 4) Rotas dinâmicas precisam declarar os IDs de exemplo
for (const f of ["src/app/(portal)/repositorios/[id]/page.tsx", "src/app/(portal)/campanhas/[id]/page.tsx"]) {
  fs.appendFileSync(f, '\nexport function generateStaticParams() {\n  return [{ id: "1" }, { id: "2" }];\n}\n');
}
console.log(`Versão estática preparada (basePath ${base}).`);
