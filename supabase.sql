-- Painel do Felipe: tabela, imagens e regras de privacidade.
-- Cole tudo em Supabase > SQL Editor > New query e toque em Run. Pode rodar de novo sem perder nada.

create table if not exists public.painel_itens (
  dono       uuid        not null default auth.uid() references auth.users (id) on delete cascade,
  id         text        not null check (char_length(id) between 1 and 200),
  dados      jsonb,                                            -- vazio quer dizer que o item foi excluído
  mudou_em   bigint      not null,                             -- quando a pessoa mudou, no relógio do aparelho
  gravado_em timestamptz not null default clock_timestamp(),   -- quando chegou aqui
  primary key (dono, id)
);
create index if not exists painel_itens_novidades on public.painel_itens (dono, gravado_em, id);

-- Se dois aparelhos mudarem o mesmo item, fica a mudança mais recente.
create or replace function public.painel_itens_antes() returns trigger
language plpgsql set search_path = '' as $$
begin
  if tg_op = 'UPDATE' and new.mudou_em < old.mudou_em then return null; end if;
  new.gravado_em := clock_timestamp();
  return new;
end $$;
drop trigger if exists painel_itens_antes on public.painel_itens;
create trigger painel_itens_antes before insert or update on public.painel_itens
  for each row execute function public.painel_itens_antes();

-- Cada pessoa só lê e grava o que é dela. Quem não entrou na conta não vê nada.
alter table public.painel_itens enable row level security;
revoke all on public.painel_itens from anon, authenticated;
grant select, insert, update on public.painel_itens to authenticated;
drop policy if exists "painel: só os meus itens" on public.painel_itens;
create policy "painel: só os meus itens" on public.painel_itens for all to authenticated
  using (dono = (select auth.uid())) with check (dono = (select auth.uid()));

-- Imagens: espaço privado, com uma pasta por pessoa.
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('painel-imagens', 'painel-imagens', false, 10485760, array['image/jpeg', 'image/png', 'image/webp', 'image/gif'])
on conflict (id) do update set public = false, file_size_limit = excluded.file_size_limit, allowed_mime_types = excluded.allowed_mime_types;
drop policy if exists "painel: só as minhas imagens" on storage.objects;
create policy "painel: só as minhas imagens" on storage.objects for all to authenticated
  using (bucket_id = 'painel-imagens' and (storage.foldername(name))[1] = (select auth.uid())::text)
  with check (bucket_id = 'painel-imagens' and (storage.foldername(name))[1] = (select auth.uid())::text);

select 'Tudo pronto' as resultado;
