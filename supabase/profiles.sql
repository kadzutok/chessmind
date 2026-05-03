-- Run this in Supabase SQL Editor (Dashboard → SQL Editor → New query)

-- 1. Profiles table (synced with Supabase Auth)
create table if not exists profiles (
  id uuid references auth.users on delete cascade primary key,
  username text unique,
  city text default '',
  country text default '',
  rating int default 1200,
  games_played int default 0,
  wins int default 0,
  draws int default 0,
  losses int default 0,
  is_pro boolean default false,
  thinking_style text default '',
  cognitive_profile jsonb default '{"riskTaking":50,"patience":50,"creativity":50,"pressureHandling":50,"strategicDepth":50}'::jsonb,
  created_at timestamptz default now(),
  updated_at timestamptz default now()
);

-- 2. Enable RLS
alter table profiles enable row level security;

-- 3. Policies (drop first to make this script re-runnable)
drop policy if exists "Public profiles are viewable by everyone" on profiles;
drop policy if exists "Users can insert their own profile" on profiles;
drop policy if exists "Users can update their own profile" on profiles;

create policy "Public profiles are viewable by everyone"
  on profiles for select using (true);

create policy "Authenticated users can insert profiles"
  on profiles for insert with check (true);

create policy "Users can update their own profile"
  on profiles for update using (auth.uid() = id);

-- 4. Auto-create profile when user signs up
create or replace function handle_new_user()
returns trigger as $$
declare
  base_username text;
  final_username text;
begin
  base_username := coalesce(new.raw_user_meta_data->>'full_name', split_part(new.email, '@', 1));
  final_username := base_username;
  
  -- If username exists, append part of UUID
  if exists (select 1 from public.profiles where username = final_username) then
    final_username := base_username || '_' || substr(new.id::text, 1, 4);
  end if;

  insert into public.profiles (id, username)
  values (new.id, final_username)
  on conflict (id) do nothing;
  return new;
end;
$$ language plpgsql security definer;

-- Trigger on new auth user
drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function handle_new_user();

-- 5. Games table (if not exists)
create table if not exists games (
  id uuid default gen_random_uuid() primary key,
  white_player_id uuid references profiles(id),
  black_player_id uuid references profiles(id),
  pgn text default '',
  result text, -- 'white', 'black', 'draw'
  game_mode text default 'vs_human',
  room_id text,
  ai_analysis jsonb,
  created_at timestamptz default now()
);

alter table games enable row level security;
drop policy if exists "Games are viewable by everyone" on games;
drop policy if exists "Authenticated users can insert games" on games;
create policy "Games are viewable by everyone" on games for select using (true);
create policy "Authenticated users can insert games" on games for insert with check (true);

-- 6. update_player_stats RPC
create or replace function update_player_stats(
  player_id uuid,
  won boolean,
  rating_delta int
) returns void as $$
begin
  update profiles set
    games_played = games_played + 1,
    wins = wins + case when won then 1 else 0 end,
    losses = losses + case when not won and rating_delta < 0 then 1 else 0 end,
    draws = draws + case when rating_delta = 0 and not won then 1 else 0 end,
    rating = greatest(100, rating + rating_delta),
    updated_at = now()
  where id = player_id;
end;
$$ language plpgsql security definer;

-- ⚡ BACKFILL: populate profiles for already-registered users
-- Run this once to add existing auth users into profiles table
insert into public.profiles (id, username)
select
  id,
  coalesce(
    raw_user_meta_data->>'full_name',
    raw_user_meta_data->>'name',
    split_part(email, '@', 1)
  )
from auth.users
on conflict (id) do nothing;

-- 7. Additional indexes for performance
create index if not exists idx_games_white_player on games(white_player_id);
create index if not exists idx_games_black_player on games(black_player_id);
create index if not exists idx_games_room_id on games(room_id);
