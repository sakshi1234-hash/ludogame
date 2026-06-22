-- ============================================================
-- LUDO GAME - Supabase Database Schema
-- Run this in your Supabase SQL Editor
-- ============================================================

-- Enable UUID extension
create extension if not exists "uuid-ossp";

-- ============================================================
-- PROFILES TABLE (extends auth.users)
-- ============================================================
create table if not exists public.profiles (
  id uuid references auth.users(id) on delete cascade primary key,
  username text unique not null,
  avatar_color text default 'red',
  wins integer default 0,
  losses integer default 0,
  games_played integer default 0,
  created_at timestamp with time zone default now(),
  updated_at timestamp with time zone default now()
);

-- RLS Policies for profiles
alter table public.profiles enable row level security;

create policy "Public profiles are viewable by everyone"
  on public.profiles for select using (true);

create policy "Users can insert their own profile"
  on public.profiles for insert with check (auth.uid() = id);

create policy "Users can update their own profile"
  on public.profiles for update using (auth.uid() = id);

-- ============================================================
-- GAME ROOMS TABLE
-- ============================================================
create table if not exists public.game_rooms (
  id uuid default uuid_generate_v4() primary key,
  room_code text unique not null,
  host_id uuid references public.profiles(id) on delete cascade,
  status text default 'waiting' check (status in ('waiting', 'playing', 'finished')),
  max_players integer default 4,
  current_players integer default 0,
  created_at timestamp with time zone default now(),
  updated_at timestamp with time zone default now()
);

alter table public.game_rooms enable row level security;

create policy "Game rooms are viewable by everyone"
  on public.game_rooms for select using (true);

create policy "Authenticated users can create rooms"
  on public.game_rooms for insert with check (auth.role() = 'authenticated');

create policy "Host can update their room"
  on public.game_rooms for update using (auth.uid() = host_id);

-- ============================================================
-- GAME STATES TABLE (real-time game board state)
-- ============================================================
create table if not exists public.game_states (
  id uuid default uuid_generate_v4() primary key,
  room_id uuid references public.game_rooms(id) on delete cascade unique,
  current_player_index integer default 0,
  dice_value integer,
  dice_rolled boolean default false,
  winner_id uuid references public.profiles(id),
  players jsonb default '[]'::jsonb,  -- [{id, username, color, pieces:[{id, position, isHome, isFinished}]}]
  game_log jsonb default '[]'::jsonb,
  created_at timestamp with time zone default now(),
  updated_at timestamp with time zone default now()
);

alter table public.game_states enable row level security;

create policy "Game states viewable by all"
  on public.game_states for select using (true);

create policy "Authenticated users can manage game states"
  on public.game_states for all using (auth.role() = 'authenticated');

-- ============================================================
-- GAME PLAYERS TABLE (room membership)
-- ============================================================
create table if not exists public.game_players (
  id uuid default uuid_generate_v4() primary key,
  room_id uuid references public.game_rooms(id) on delete cascade,
  player_id uuid references public.profiles(id) on delete cascade,
  color text not null check (color in ('red', 'blue', 'green', 'yellow')),
  player_index integer not null,
  joined_at timestamp with time zone default now(),
  unique(room_id, player_id),
  unique(room_id, color),
  unique(room_id, player_index)
);

alter table public.game_players enable row level security;

create policy "Game players viewable by all"
  on public.game_players for select using (true);

create policy "Authenticated users can join games"
  on public.game_players for insert with check (auth.role() = 'authenticated');

create policy "Players can leave games"
  on public.game_players for delete using (auth.uid() = player_id);

-- ============================================================
-- LEADERBOARD VIEW
-- ============================================================
create or replace view public.leaderboard as
  select
    p.id,
    p.username,
    p.avatar_color,
    p.wins,
    p.losses,
    p.games_played,
    case when p.games_played > 0 then round((p.wins::decimal / p.games_played) * 100, 1) else 0 end as win_rate
  from public.profiles p
  order by p.wins desc, p.win_rate desc;

-- ============================================================
-- TRIGGERS
-- ============================================================

-- Auto-create profile on user signup
create or replace function public.handle_new_user()
returns trigger language plpgsql security definer set search_path = public
as $$
begin
  insert into public.profiles (id, username)
  values (new.id, coalesce(new.raw_user_meta_data->>'username', split_part(new.email, '@', 1)));
  return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute procedure public.handle_new_user();

-- Update updated_at timestamps
create or replace function update_updated_at_column()
returns trigger language plpgsql
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

create trigger update_profiles_updated_at before update on public.profiles
  for each row execute procedure update_updated_at_column();

create trigger update_game_rooms_updated_at before update on public.game_rooms
  for each row execute procedure update_updated_at_column();

create trigger update_game_states_updated_at before update on public.game_states
  for each row execute procedure update_updated_at_column();

-- ============================================================
-- REALTIME SUBSCRIPTIONS
-- Enable realtime for game_states
-- ============================================================
alter publication supabase_realtime add table public.game_states;
alter publication supabase_realtime add table public.game_rooms;
alter publication supabase_realtime add table public.game_players;

-- ============================================================
-- DONE! Your Ludo DB is ready.
-- ============================================================
