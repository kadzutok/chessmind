-- Run this in Supabase SQL Editor (Dashboard → SQL Editor → New query)

-- 1. Matchmaking queue table
create table if not exists matchmaking_queue (
  id uuid default gen_random_uuid() primary key,
  user_id uuid,
  username text not null,
  rating int default 1200,
  time_control int default 300,
  status text default 'waiting',
  room_id text,
  created_at timestamptz default now()
);

-- 2. Enable RLS
alter table matchmaking_queue enable row level security;

-- 3. Policies (drop first to make re-runnable)
drop policy if exists "Anyone can insert into queue" on matchmaking_queue;
drop policy if exists "Anyone can read queue" on matchmaking_queue;
drop policy if exists "Anyone can update queue" on matchmaking_queue;
drop policy if exists "Anyone can delete from queue" on matchmaking_queue;

create policy "Anyone can insert into queue" on matchmaking_queue
  for insert with check (true);

create policy "Anyone can read queue" on matchmaking_queue
  for select using (true);

create policy "Anyone can update queue" on matchmaking_queue
  for update using (true);

create policy "Anyone can delete from queue" on matchmaking_queue
  for delete using (true);

-- 4. RPC to atomically find or create a match (avoids race conditions)
create or replace function find_or_create_match(
  p_user_id text,
  p_username text,
  p_rating int,
  p_time_control int
) returns json as $$
declare
  waiting record;
  new_room_id text;
  new_id uuid;
begin
  -- Generate 6-char room ID
  new_room_id := upper(substring(encode(gen_random_bytes(4), 'hex') from 1 for 6));

  -- Remove stale entries for this user
  delete from matchmaking_queue where user_id = p_user_id;

  -- Try to claim a waiting player
  select * into waiting
  from matchmaking_queue
  where status = 'waiting'
    and user_id != p_user_id
    and time_control = p_time_control
  order by created_at asc
  limit 1
  for update skip locked;

  if found then
    -- Match found! Update waiting player → they become WHITE
    update matchmaking_queue
    set status = 'matched', room_id = new_room_id
    where id = waiting.id;

    -- We (joining player) become BLACK
    return json_build_object(
      'matched', true,
      'room_id', new_room_id,
      'color', 'black',
      'opponent', json_build_object('username', waiting.username, 'rating', waiting.rating)
    );
  else
    -- No match — join the queue as WHITE (will wait)
    insert into matchmaking_queue (user_id, username, rating, time_control, status)
    values (p_user_id, p_username, p_rating, p_time_control, 'waiting')
    returning id into new_id;

    return json_build_object(
      'matched', false,
      'queue_id', new_id,
      'color', 'white'
    );
  end if;
end;
$$ language plpgsql security definer;
