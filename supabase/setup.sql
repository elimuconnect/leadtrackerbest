-- LEAD FINDER: run this entire script in Supabase SQL Editor.
-- Creates a private per-user leads table. GitHub collector writes only to the owner UUID secret.

create extension if not exists pgcrypto;

create table if not exists public.leads (
  id uuid primary key default gen_random_uuid(),
  owner_id uuid not null references auth.users(id) on delete cascade,
  title text not null,
  description text,
  niche text not null check (niche in ('web_dev','online_tuition')),
  score integer not null default 0 check (score between 0 and 15),
  source text,
  link text not null,
  status text not null default 'new' check (status in ('new','contacted','won','dismissed')),
  published_at timestamptz,
  country text,
  budget text,
  created_at timestamptz not null default now(),
  unique(owner_id,link)
);

create index if not exists leads_owner_created_idx on public.leads(owner_id,created_at desc);
create index if not exists leads_owner_niche_status_idx on public.leads(owner_id,niche,status);
create index if not exists leads_owner_score_idx on public.leads(owner_id,score desc);

alter table public.leads enable row level security;

drop policy if exists "Users read their own leads" on public.leads;
create policy "Users read their own leads" on public.leads
for select to authenticated using (auth.uid() = owner_id);

drop policy if exists "Users insert their own leads" on public.leads;
create policy "Users insert their own leads" on public.leads
for insert to authenticated with check (auth.uid() = owner_id);

drop policy if exists "Users update their own leads" on public.leads;
create policy "Users update their own leads" on public.leads
for update to authenticated using (auth.uid() = owner_id) with check (auth.uid() = owner_id);

drop policy if exists "Users delete their own leads" on public.leads;
create policy "Users delete their own leads" on public.leads
for delete to authenticated using (auth.uid() = owner_id);

-- No anonymous access. GitHub Actions uses service_role server-side, which bypasses RLS.
-- Never put service_role in config.js, HTML, JavaScript served to browsers, or GitHub commits.
