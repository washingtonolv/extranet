-- Banners passam a guardar a arte no Dropbox (por ID do arquivo), não no Supabase Storage.
alter table public.banners alter column imagem_url drop not null;
alter table public.banners add column if not exists dropbox_file_id text;
