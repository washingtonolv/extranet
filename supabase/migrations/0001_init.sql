-- ExtraNet: esquema inicial. Arquivos NÃO ficam no Supabase; ficam no Dropbox.
-- O banco guarda apenas metadados e o vínculo com pastas do Dropbox (por ID, não por caminho,
-- assim mover/renomear a pasta no Dropbox não quebra o portal).

create table public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  nome text,
  role text not null default 'franquia' check (role in ('admin','editor','franquia')),
  created_at timestamptz not null default now()
);

create table public.banners (
  id uuid primary key default gen_random_uuid(),
  titulo text not null,
  imagem_url text not null,
  link text,
  ordem int not null default 0,
  ativo boolean not null default true
);

create table public.comunicados (
  id uuid primary key default gen_random_uuid(),
  titulo text not null,
  corpo text,
  categoria text not null default 'Geral',
  publicado_em date not null default current_date,
  fixado boolean not null default false,
  created_by uuid references auth.users(id)
);

create table public.eventos (
  id uuid primary key default gen_random_uuid(),
  titulo text not null,
  data date not null,
  descricao text
);

create table public.campanhas (
  id uuid primary key default gen_random_uuid(),
  nome text not null,
  descricao text,
  capa_url text,
  inicio date,
  fim date,
  -- pasta do Dropbox com os materiais da campanha, ex.: "id:AAAA..."
  dropbox_folder_id text,
  ativa boolean not null default true
);

-- Atalhos de raiz para o explorador de arquivos (Marketing, Operações, Lojas...)
create table public.repositorios (
  id uuid primary key default gen_random_uuid(),
  nome text not null,
  icone text not null default 'folder',
  dropbox_folder_id text not null,
  ordem int not null default 0
);

alter table public.profiles enable row level security;
alter table public.banners enable row level security;
alter table public.comunicados enable row level security;
alter table public.eventos enable row level security;
alter table public.campanhas enable row level security;
alter table public.repositorios enable row level security;

create or replace function public.is_staff() returns boolean
language sql stable security definer set search_path = public as $$
  select exists (select 1 from profiles where id = auth.uid() and role in ('admin','editor'));
$$;

-- Leitura: qualquer usuário logado. Escrita: admin/editor.
do $$
declare t text;
begin
  foreach t in array array['banners','comunicados','eventos','campanhas','repositorios'] loop
    execute format('create policy "ler_%1$s" on public.%1$I for select to authenticated using (true)', t);
    execute format('create policy "escrever_%1$s" on public.%1$I for all to authenticated using (public.is_staff()) with check (public.is_staff())', t);
  end loop;
end $$;

create policy "ver_proprio_perfil" on public.profiles for select to authenticated using (id = auth.uid() or public.is_staff());

-- Cria o perfil automaticamente no primeiro login
create or replace function public.handle_new_user() returns trigger
language plpgsql security definer set search_path = public as $$
begin
  insert into profiles (id, nome) values (new.id, coalesce(new.raw_user_meta_data->>'nome', new.email));
  return new;
end $$;

create trigger on_auth_user_created after insert on auth.users
  for each row execute function public.handle_new_user();
