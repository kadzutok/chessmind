-- ChessMind Database Schema

-- Users
create table public.users (
  id uuid references auth.users on delete cascade primary key,
  username text unique not null,
  email text,
  city text,
  country text default 'KZ',
  rating integer default 1200,
  games_played integer default 0,
  wins integer default 0,
  cognitive_profile jsonb,
  is_pro boolean default false,
  created_at timestamp with time zone default now()
);

-- Enable RLS
alter table public.users enable row level security;
create policy "Users can view all profiles" on public.users for select using (true);
create policy "Users can update own profile" on public.users for update using (auth.uid() = id);
create policy "Users can insert own profile" on public.users for insert with check (auth.uid() = id);

-- Games
create table public.games (
  id uuid primary key default gen_random_uuid(),
  white_player_id uuid references public.users(id),
  black_player_id uuid references public.users(id),
  pgn text not null,
  result text check (result in ('white', 'black', 'draw')),
  game_mode text check (game_mode in ('multiplayer', 'vs_ai', 'local')),
  room_id text,
  ai_analysis jsonb,
  created_at timestamp with time zone default now()
);

-- Enable RLS for games
alter table public.games enable row level security;
create policy "Games are viewable by players" on public.games for select using (
  auth.uid() = white_player_id or auth.uid() = black_player_id
);
create policy "Anyone can insert games" on public.games for insert with check (true);
create policy "Players can update their games" on public.games for update using (
  auth.uid() = white_player_id or auth.uid() = black_player_id
);

-- Leaderboard view
create or replace view public.leaderboard_by_city as
select
  u.id,
  u.username,
  u.rating,
  u.city,
  u.games_played,
  u.wins,
  u.is_pro,
  rank() over (partition by u.city order by u.rating desc) as city_rank,
  rank() over (order by u.rating desc) as global_rank
from public.users u
where u.games_played > 0;

-- Function to update player stats after game
create or replace function public.update_player_stats(
  player_id uuid,
  won boolean,
  rating_delta integer
)
returns void as $$
begin
  update public.users
  set
    games_played = games_played + 1,
    wins = wins + (case when won then 1 else 0 end),
    rating = greatest(100, rating + rating_delta)
  where id = player_id;
end;
$$ language plpgsql security definer;

-- Trigger to create user profile on signup
create or replace function public.handle_new_user()
returns trigger as $$
begin
  insert into public.users (id, username, email)
  values (
    new.id,
    coalesce(new.raw_user_meta_data->>'name', split_part(new.email, '@', 1)),
    new.email
  )
  on conflict (id) do nothing;
  return new;
end;
$$ language plpgsql security definer;

create trigger on_auth_user_created
  after insert on auth.users
  for each row execute procedure public.handle_new_user();
