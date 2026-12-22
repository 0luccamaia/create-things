-- Create Things: álbum ao vivo.
-- Cole tudo no SQL Editor do Supabase e clique em Run. Pode rodar de novo sem perder nada.
--
-- Quem pode o quê:
--   convidado (sem conta): só mandar fotos para um álbum aberto, sabendo o código do QR.
--     Não vê, não troca e não apaga foto nenhuma, nem a que mandou.
--   organizador (com conta): vê, aprova e apaga só o que é dos próprios álbuns.

create table if not exists public.albuns (
  id uuid primary key default gen_random_uuid(),
  codigo text not null unique default left(replace(gen_random_uuid()::text, '-', ''), 12),
  dono uuid not null default auth.uid() references auth.users (id) on delete cascade,
  projeto text not null check (char_length(projeto) between 1 and 40),
  nome text not null default '' check (char_length(nome) <= 60),
  aberto boolean not null default true,
  limite int not null default 600 check (limite between 1 and 1000),
  criado timestamptz not null default now(),
  unique (dono, projeto)
);

create table if not exists public.envios (
  id uuid primary key default gen_random_uuid(),
  album uuid not null references public.albuns (id) on delete cascade,
  nome text not null default '' check (char_length(nome) <= 40),
  largura int not null check (largura between 1 and 10000),
  altura int not null check (altura between 1 and 10000),
  tirada timestamptz,
  estado text not null default 'enviando' check (estado in ('enviando', 'nova', 'aprovada', 'fora')),
  criado timestamptz not null default now()
);
create index if not exists envios_album on public.envios (album, criado);

alter table public.albuns enable row level security;
alter table public.envios enable row level security;

-- ninguém ganha acesso por padrão; só o que está escrito abaixo
revoke all on public.albuns, public.envios from public, anon, authenticated;
grant select, delete on public.albuns to authenticated;
grant insert (projeto, nome) on public.albuns to authenticated;
grant update (nome, aberto) on public.albuns to authenticated;
grant select, delete on public.envios to authenticated;
grant update (estado) on public.envios to authenticated;

drop policy if exists "dono ve o album" on public.albuns;
create policy "dono ve o album" on public.albuns for select to authenticated using (dono = (select auth.uid()));
drop policy if exists "dono cria o album" on public.albuns;
create policy "dono cria o album" on public.albuns for insert to authenticated with check (dono = (select auth.uid()));
drop policy if exists "dono muda o album" on public.albuns;
create policy "dono muda o album" on public.albuns for update to authenticated using (dono = (select auth.uid())) with check (dono = (select auth.uid()));
drop policy if exists "dono apaga o album" on public.albuns;
create policy "dono apaga o album" on public.albuns for delete to authenticated using (dono = (select auth.uid()));

drop policy if exists "dono ve os envios" on public.envios;
create policy "dono ve os envios" on public.envios for select to authenticated
  using (exists (select 1 from public.albuns a where a.id = album and a.dono = (select auth.uid())));
drop policy if exists "dono decide os envios" on public.envios;
create policy "dono decide os envios" on public.envios for update to authenticated
  using (estado <> 'enviando' and exists (select 1 from public.albuns a where a.id = album and a.dono = (select auth.uid())))
  with check (estado <> 'enviando' and exists (select 1 from public.albuns a where a.id = album and a.dono = (select auth.uid())));
drop policy if exists "dono apaga os envios" on public.envios;
create policy "dono apaga os envios" on public.envios for delete to authenticated
  using (exists (select 1 from public.albuns a where a.id = album and a.dono = (select auth.uid())));

-- ---------- o caminho do convidado ----------
-- 1. o que o QR mostra: só o nome do evento e se está aberto
create or replace function public.album_publico(p_codigo text)
returns table (nome text, aberto boolean)
language sql stable security definer set search_path = ''
as $$ select a.nome, a.aberto from public.albuns a where a.codigo = p_codigo $$;

-- 2. reserva um lugar para a foto, respeitando o limite do álbum
create or replace function public.reservar_envio(p_codigo text, p_nome text, p_largura int, p_altura int, p_tirada timestamptz default null)
returns text
language plpgsql volatile security definer set search_path = ''
as $$
declare v public.albuns; n int; novo uuid;
begin
  select * into v from public.albuns a where a.codigo = p_codigo for update;
  if not found or not v.aberto then raise exception 'album_fechado'; end if;
  delete from public.envios e where e.album = v.id and e.estado = 'enviando' and e.criado < now() - interval '1 hour';
  select count(*) into n from public.envios e where e.album = v.id;
  if n >= v.limite then raise exception 'album_cheio'; end if;
  insert into public.envios (album, nome, largura, altura, tirada)
    values (v.id, left(btrim(coalesce(p_nome, '')), 40), p_largura, p_altura, p_tirada) returning id into novo;
  return v.id || '/' || novo;
end $$;

-- 3. a foto só aparece para a equipe depois que o arquivo chegou
create or replace function public.confirmar_envio(p_caminho text)
returns boolean
language plpgsql volatile security definer set search_path = ''
as $$
begin
  update public.envios e set estado = 'nova'
    where e.album || '/' || e.id = p_caminho and e.estado = 'enviando'
      and exists (select 1 from storage.objects o where o.bucket_id = 'album' and o.name = p_caminho || '.jpg');
  return found;
end $$;

-- usada pela regra do armazenamento: só entra arquivo com lugar reservado há pouco
create schema if not exists album_privado;
revoke all on schema album_privado from public;
grant usage on schema album_privado to anon, authenticated;
create or replace function album_privado.pode_subir(p_arquivo text)
returns boolean
language sql stable security definer set search_path = ''
as $$
  select exists (
    select 1 from public.envios e join public.albuns a on a.id = e.album
    where e.estado = 'enviando' and a.aberto and e.criado > now() - interval '15 minutes'
      and p_arquivo in (e.album || '/' || e.id || '.jpg', e.album || '/' || e.id || '_m.jpg'))
$$;

revoke all on function public.album_publico(text), public.reservar_envio(text, text, int, int, timestamptz), public.confirmar_envio(text), album_privado.pode_subir(text) from public;
grant execute on function public.album_publico(text), public.reservar_envio(text, text, int, int, timestamptz), public.confirmar_envio(text), album_privado.pode_subir(text) to anon, authenticated;

-- ---------- arquivos ----------
-- espaço fechado: as fotos só abrem com link temporário pedido pelo organizador
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
  values ('album', 'album', false, 6291456, array['image/jpeg'])
  on conflict (id) do update set public = false, file_size_limit = excluded.file_size_limit, allowed_mime_types = excluded.allowed_mime_types;

drop policy if exists "album: convidado envia" on storage.objects;
create policy "album: convidado envia" on storage.objects for insert to anon, authenticated
  with check (bucket_id = 'album' and album_privado.pode_subir(name));
drop policy if exists "album: dono ve" on storage.objects;
create policy "album: dono ve" on storage.objects for select to authenticated
  using (bucket_id = 'album' and exists (select 1 from public.albuns a where a.id::text = split_part(name, '/', 1) and a.dono = (select auth.uid())));
drop policy if exists "album: dono apaga" on storage.objects;
create policy "album: dono apaga" on storage.objects for delete to authenticated
  using (bucket_id = 'album' and exists (select 1 from public.albuns a where a.id::text = split_part(name, '/', 1) and a.dono = (select auth.uid())));

-- ---------- aviso na hora ----------
do $$ begin
  if not exists (select 1 from pg_publication_tables where pubname = 'supabase_realtime' and schemaname = 'public' and tablename = 'envios') then
    alter publication supabase_realtime add table public.envios;
  end if;
end $$;
