-- ================================================================
-- RePrice AI – Supabase Database Setup
-- Run this in Supabase Dashboard > SQL Editor
-- ================================================================

-- Reference prices the AI uses as context
create table if not exists reference_prices (
  id             bigint generated always as identity primary key,
  category       text not null,          -- smartphone | laptop | camera
  brand          text not null,
  model          text not null,
  release_year   int,
  original_price numeric not null,        -- new price in THB
  notes          text
);

-- Optional: comparable listings for the price comparison feature
create table if not exists comparable_listings (
  id         bigint generated always as identity primary key,
  category   text not null,
  brand      text not null,
  model      text not null,
  price      numeric not null,
  condition  text,
  source     text,
  listed_at  date default current_date
);

-- Saved estimates (one row per estimate)
create table if not exists estimates (
  id              bigint generated always as identity primary key,
  user_id         uuid not null references auth.users(id) on delete cascade,
  category        text not null,
  brand           text not null,
  model           text not null,
  age_years       numeric not null,
  condition       text not null,
  specs           text,
  estimated_price numeric not null,
  min_price       numeric not null,
  max_price       numeric not null,
  raises_price    text[],
  lowers_price    text[],
  selling_tips    text[],
  summary         text,
  created_at      timestamptz default now()
);

-- ---- Row Level Security ----
alter table estimates          enable row level security;
alter table reference_prices   enable row level security;
alter table comparable_listings enable row level security;

-- Estimates: users can only see and manage their own rows
create policy "own estimates select" on estimates
  for select to authenticated using (auth.uid() = user_id);

create policy "own estimates insert" on estimates
  for insert to authenticated with check (auth.uid() = user_id);

create policy "own estimates delete" on estimates
  for delete to authenticated using (auth.uid() = user_id);

-- Reference prices & listings: all authenticated users can read
create policy "read reference prices" on reference_prices
  for select to authenticated using (true);

create policy "read listings" on comparable_listings
  for select to authenticated using (true);

-- ================================================================
-- Seed Reference Data (expand with real prices)
-- ================================================================
insert into reference_prices (category, brand, model, release_year, original_price) values
  ('smartphone', 'Apple',   'iPhone 15 Pro',      2023, 44900),
  ('smartphone', 'Apple',   'iPhone 15',          2023, 34900),
  ('smartphone', 'Apple',   'iPhone 14',          2022, 30900),
  ('smartphone', 'Apple',   'iPhone 13',          2021, 26900),
  ('smartphone', 'Apple',   'iPhone 12',          2020, 23900),
  ('smartphone', 'Samsung', 'Galaxy S24 Ultra',   2024, 54900),
  ('smartphone', 'Samsung', 'Galaxy S23',         2023, 32900),
  ('smartphone', 'Samsung', 'Galaxy A54',         2023, 14990),
  ('smartphone', 'Google',  'Pixel 8 Pro',        2023, 38900),
  ('smartphone', 'Xiaomi',  'Xiaomi 13T Pro',     2023, 22990),
  ('laptop',     'Apple',   'MacBook Air M2',     2022, 49900),
  ('laptop',     'Apple',   'MacBook Pro 14 M3',  2023, 71900),
  ('laptop',     'Lenovo',  'ThinkPad E14',       2022, 25900),
  ('laptop',     'Dell',    'XPS 15',             2023, 59900),
  ('laptop',     'ASUS',    'VivoBook 15',        2022, 18990),
  ('laptop',     'HP',      'Pavilion 15',        2022, 19990),
  ('camera',     'Sony',    'Alpha A7 IV',        2021, 89900),
  ('camera',     'Canon',   'EOS R6 Mark II',     2022, 82900),
  ('camera',     'Nikon',   'Z6 III',             2024, 89900),
  ('camera',     'Sony',    'ZV-E10',             2021, 19990),
  ('camera',     'Canon',   'EOS M50 Mark II',    2020, 17990),
  ('camera',     'Fujifilm','X-T5',               2022, 59900)
on conflict do nothing;
