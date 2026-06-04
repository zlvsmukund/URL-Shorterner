create table if not exists public.links (
  code text primary key,
  original_url text not null,
  created_at timestamptz not null default now(),
  last_click_at timestamptz null,
  expires_at timestamptz null,
  max_clicks integer null,
  click_count integer not null default 0,
  password_hash text null
);

alter table public.links enable row level security;

create policy "anonymous read short links"
on public.links
for select
to anon
using (true);

create policy "anonymous create short links"
on public.links
for insert
to anon
with check (true);

create policy "anonymous update short links"
on public.links
for update
to anon
using (true)
with check (true);
