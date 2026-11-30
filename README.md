# ExtraNet

Portal interno: banners, calendário, comunicados, campanhas e repositórios de arquivos.
Next.js + Tailwind + Supabase (login e dados) + Vercel. **Arquivos ficam no Dropbox**, nunca no Supabase.

## Rodar local
```
npm install
npm run dev
```
Sem variáveis de ambiente o portal abre em modo demonstração (dados de exemplo, sem login).

## Configurar
1. Crie um projeto Supabase e rode `supabase/migrations/0001_init.sql` e `0002_banners_dropbox.sql`.
2. Copie `.env.example` para `.env.local` e preencha.
3. Crie um app no Dropbox (escopos `files.metadata.read`, `files.content.read` e `files.content.write`, este último para subir artes de banner), gere um refresh token offline e preencha `DROPBOX_*`.
4. Cadastre em `repositorios` / `campanhas` o `dropbox_folder_id` (formato `id:...`) de cada pasta.
   Como o vínculo é por ID, mover ou renomear a pasta no Dropbox não quebra o portal.
5. Deploy: importe o repositório na Vercel e copie as mesmas variáveis.

## Como o Dropbox é usado
`/api/dropbox/list` lista a pasta e `/api/dropbox/download` redireciona para um link temporário do Dropbox.
Ambas validam que a pasta pedida está dentro da raiz liberada para o repositório/campanha.

## Painel admin
`/admin/comunicados` (item "Administração" no menu, só para admin/editor). Para promover o primeiro admin, no SQL Editor do Supabase:
```sql
update public.profiles set role = 'admin' where id = (select id from auth.users where email = 'seu@email.com');
```

`/admin/banners`: sobe a arte do hero. O navegador envia a imagem direto ao Dropbox (pasta `DROPBOX_BANNERS_PATH`) por link temporário; o banco guarda só o ID do arquivo e a home serve a imagem por `/api/banners/<id>/imagem`.
