-- Antigravity Gravity Database Migration
-- Run this in your Supabase SQL Editor

-- 1. Enable UUID Extension
create extension if not exists "uuid-ossp";

-- 2. Links Table
create table if not exists public.links (
    id uuid primary key default uuid_generate_v4(),
    user_id uuid references auth.users(id) on delete set null,
    slug varchar(32) not null unique,
    original_url text not null,
    title text,
    clicks bigint not null default 0,
    is_active boolean not null default true,
    created_at timestamp with time zone default timezone('utc'::text, now()) not null,
    updated_at timestamp with time zone default timezone('utc'::text, now()) not null
);

-- Indexes for lightning fast slug lookups (<10ms)
create index if not exists idx_links_slug on public.links(slug);
create index if not exists idx_links_user_id on public.links(user_id);
create index if not exists idx_links_created_at on public.links(created_at desc);

-- 3. Atomic Click Increment Function (Protects against concurrency race conditions)
create or replace function public.increment_link_clicks(link_slug text)
returns void
language plpgsql
security definer
as $$
begin
  update public.links
  set clicks = clicks + 1,
      updated_at = timezone('utc'::text, now())
  where slug = link_slug and is_active = true;
end;
$$;

-- 4. Row Level Security (RLS)
alter table public.links enable row level security;

-- Public read access for active slugs
create policy "Allow public read access for active slugs"
on public.links for select
using (is_active = true);

-- Allow public creation of short links
create policy "Allow insert for all users"
on public.links for insert
with check (true);

-- Allow updates
create policy "Allow update for all users"
on public.links for update
using (true);

