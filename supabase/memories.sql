-- Run this in the Supabase SQL editor for the project used by this app.
-- The browser anon key cannot create tables or buckets.

create table if not exists public.memories (
  id uuid primary key default gen_random_uuid(),
  created_at timestamptz not null default now(),
  month_key text not null,
  storage_path text not null
);

create index if not exists memories_created_at_idx
  on public.memories (created_at desc);

create index if not exists memories_month_key_idx
  on public.memories (month_key);

alter table public.memories enable row level security;

grant select, insert on public.memories to anon;

drop policy if exists "anon can read memories" on public.memories;
create policy "anon can read memories"
  on public.memories
  for select
  to anon
  using (true);

drop policy if exists "anon can insert memories" on public.memories;
create policy "anon can insert memories"
  on public.memories
  for insert
  to anon
  with check (true);

create or replace function public.enforce_memory_cooldown()
returns trigger
language plpgsql
as $$
declare
  last_created timestamptz;
begin
  select created_at
    into last_created
    from public.memories
    order by created_at desc
    limit 1;

  if last_created is not null and now() < last_created + interval '3 days' then
    raise exception 'A memory can only be added every 3 days';
  end if;

  return new;
end;
$$;

drop trigger if exists memories_cooldown on public.memories;
create trigger memories_cooldown
  before insert on public.memories
  for each row
  execute procedure public.enforce_memory_cooldown();

insert into storage.buckets (id, name, public)
values ('memories', 'memories', true)
on conflict (id) do update
set public = true;

drop policy if exists "anon can read memory files" on storage.objects;
create policy "anon can read memory files"
  on storage.objects
  for select
  to anon
  using (bucket_id = 'memories');

drop policy if exists "anon can upload memory files" on storage.objects;
create policy "anon can upload memory files"
  on storage.objects
  for insert
  to anon
  with check (bucket_id = 'memories');
