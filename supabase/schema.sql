-- Pasta Everyday — Supabase schema (run in SQL editor)

create table if not exists profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  display_name text,
  avatar_url text,
  created_at timestamptz default now()
);

create table if not exists recipes (
  id text primary key,
  slug text unique not null,
  payload jsonb not null,
  created_at timestamptz default now()
);

create table if not exists pantry_items (
  id uuid primary key default gen_random_uuid(),
  user_id uuid references profiles(id) on delete cascade,
  name text not null,
  checked boolean default true,
  created_at timestamptz default now()
);

create table if not exists recipe_variants (
  id uuid primary key default gen_random_uuid(),
  user_id uuid references profiles(id),
  parent_recipe_id text not null,
  variant_payload jsonb not null,
  missing_ingredients jsonb,
  substitutes jsonb,
  created_at timestamptz default now()
);

create table if not exists codex_entries (
  id uuid primary key default gen_random_uuid(),
  user_id uuid references profiles(id) on delete cascade,
  recipe_id text not null,
  photo_url text,
  unlocked_at timestamptz default now(),
  unique (user_id, recipe_id)
);

create table if not exists cook_sessions (
  id text primary key,
  user_id uuid references profiles(id),
  recipe_id text not null,
  status text,
  payload jsonb,
  created_at timestamptz default now()
);

insert into storage.buckets (id, name, public)
values ('cook-photos', 'cook-photos', true)
on conflict (id) do nothing;