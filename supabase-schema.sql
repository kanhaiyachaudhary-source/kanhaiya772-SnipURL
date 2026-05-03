-- ═══════════════════════════════════════════════════════════════
-- SnipURL Database Schema
-- Run this in Supabase SQL Editor (Dashboard → SQL Editor → New Query)
-- ═══════════════════════════════════════════════════════════════

-- USERS TABLE (custom auth - we use bcrypt + JWT, not Supabase Auth)
create table if not exists users (
  id uuid primary key default gen_random_uuid(),
  username text unique not null check (length(username) >= 3),
  email text unique not null,
  password_hash text not null,
  created_at timestamptz default now()
);

-- LINKS TABLE
create table if not exists links (
  id uuid primary key default gen_random_uuid(),
  user_id uuid references users(id) on delete cascade,
  slug text unique not null,
  original_url text not null,
  title text default '',
  clicks integer default 0,
  created_at timestamptz default now()
);

-- INDEXES
create unique index if not exists idx_users_username on users(lower(username));
create unique index if not exists idx_users_email on users(lower(email));
create unique index if not exists idx_links_slug on links(slug);
create index if not exists idx_links_user on links(user_id, created_at desc);

-- RLS - we handle auth at API level, so allow all
alter table users enable row level security;
alter table links enable row level security;

create policy "Allow all on users" on users for all using (true) with check (true);
create policy "Allow all on links" on links for all using (true) with check (true);
