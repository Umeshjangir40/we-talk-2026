-- WE TALK: database setup
-- Run this entire file in Supabase Dashboard > SQL Editor > New query.

create extension if not exists pgcrypto;

create table if not exists public.match_queue (
  user_id uuid primary key references auth.users(id) on delete cascade,
  gender text not null default 'Prefer not to say',
  preference text not null default 'Any',
  created_at timestamptz not null default now()
);

create table if not exists public.chat_rooms (
  id uuid primary key default gen_random_uuid(),
  user_one uuid not null references auth.users(id) on delete cascade,
  user_two uuid not null references auth.users(id) on delete cascade,
  created_at timestamptz not null default now(),
  active boolean not null default true,
  check (user_one <> user_two)
);

create table if not exists public.messages (
  id uuid primary key default gen_random_uuid(),
  room_id uuid not null references public.chat_rooms(id) on delete cascade,
  sender_id uuid not null references auth.users(id) on delete cascade,
  body text not null check (char_length(body) between 1 and 2000),
  created_at timestamptz not null default now()
);

create index if not exists messages_room_created_idx on public.messages(room_id, created_at);

alter table public.match_queue enable row level security;
alter table public.chat_rooms enable row level security;
alter table public.messages enable row level security;

drop policy if exists "Queue owner can read own row" on public.match_queue;
create policy "Queue owner can read own row" on public.match_queue
for select to authenticated using (auth.uid() = user_id);

drop policy if exists "Room members can read rooms" on public.chat_rooms;
create policy "Room members can read rooms" on public.chat_rooms
for select to authenticated using (auth.uid() = user_one or auth.uid() = user_two);

drop policy if exists "Room members can read messages" on public.messages;
create policy "Room members can read messages" on public.messages
for select to authenticated using (
  exists (select 1 from public.chat_rooms r
    where r.id = room_id and (r.user_one = auth.uid() or r.user_two = auth.uid()))
);

drop policy if exists "Room members can send messages" on public.messages;
create policy "Room members can send messages" on public.messages
for insert to authenticated with check (
  sender_id = auth.uid() and exists (
    select 1 from public.chat_rooms r
    where r.id = room_id and r.active and (r.user_one = auth.uid() or r.user_two = auth.uid())
  )
);

-- Realtime updates for chat messages.
do $$ begin
  alter publication supabase_realtime add table public.messages;
exception when duplicate_object then null;
when undefined_object then null;
end $$;

create or replace function public.find_or_create_match(p_gender text, p_preference text)
returns table(room_id uuid, partner_id uuid, partner_gender text)
language plpgsql security definer set search_path = public
as $$
declare
  me uuid := auth.uid();
  candidate record;
  new_room uuid;
begin
  if me is null then raise exception 'Please sign in first'; end if;

  delete from public.match_queue q
  where q.user_id = me;

  select q.user_id, q.gender into candidate
  from public.match_queue q
  where q.user_id <> me
    and (p_preference = 'Any' or
         (p_preference = 'Men' and q.gender = 'Male') or
         (p_preference = 'Women' and q.gender = 'Female'))
    and (q.preference = 'Any' or
         (q.preference = 'Men' and p_gender = 'Male') or
         (q.preference = 'Women' and p_gender = 'Female'))
  order by q.created_at
  for update skip locked
  limit 1;

  if candidate.user_id is not null then
    delete from public.match_queue where user_id = candidate.user_id;
    insert into public.chat_rooms(user_one, user_two) values (me, candidate.user_id)
      returning id into new_room;
    return query select new_room, candidate.user_id, candidate.gender;
    return;
  end if;

  insert into public.match_queue(user_id, gender, preference)
    values (me, coalesce(p_gender, 'Prefer not to say'), coalesce(p_preference, 'Any'))
    on conflict (user_id) do update set gender = excluded.gender,
      preference = excluded.preference, created_at = now();
  return;
end;
$$;

create or replace function public.check_match()
returns table(room_id uuid, partner_id uuid, partner_gender text)
language plpgsql security definer set search_path = public
as $$
declare
  me uuid := auth.uid();
  found_room record;
  other_id uuid;
  other_gender text;
begin
  if me is null then raise exception 'Please sign in first'; end if;
  select r.id, case when r.user_one = me then r.user_two else r.user_one end as other_user
    into found_room
  from public.chat_rooms r
  where r.active and (r.user_one = me or r.user_two = me)
  order by r.created_at desc limit 1;
  if found_room.id is not null then
    other_id := found_room.other_user;
    select coalesce(q.gender, 'Stranger') into other_gender
    from public.match_queue q where q.user_id = other_id;
    return query select found_room.id, other_id, coalesce(other_gender, 'Stranger');
    return;
  end if;
  return;
end;
$$;

create or replace function public.leave_chat(p_room_id uuid)
returns void language plpgsql security definer set search_path = public
as $$
begin
  update public.chat_rooms set active = false
  where id = p_room_id and (user_one = auth.uid() or user_two = auth.uid());
  delete from public.match_queue where user_id = auth.uid();
end;
$$;

grant execute on function public.find_or_create_match(text,text) to authenticated;
grant execute on function public.check_match() to authenticated;
grant execute on function public.leave_chat(uuid) to authenticated;
grant select on public.match_queue, public.chat_rooms, public.messages to authenticated;
grant insert on public.messages to authenticated;
