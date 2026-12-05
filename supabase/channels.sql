-- Channels that group leaders add: run this once in the Supabase SQL editor,
-- after announcements.sql. Every group still has #general (and the built-in
-- groups #announcements) in src/data/channels.ts. This table holds the extra
-- channels leaders create from the group page.

-- 0. In case announcements.sql hasn't been run yet: which channel a message is in.
alter table public.messages
  add column if not exists channel text not null default 'general';

-- 1. Is the signed-in person the leader of this group? Same rule as
--    announcements.sql: you started the group, or you accepted leading it.
--    "security definer" lets the policies below read leader_applications.
create or replace function public.is_group_leader(gid text)
returns boolean
language sql
stable
security definer set search_path = ''
as $$
  select exists (
    select 1 from public.leader_applications la
    where la.group_id = gid
      and la.user_id = (select auth.uid())
      and (
        la.status = 'accepted'
        or (la.new_group_name is not null and la.status = 'approved')
      )
  );
$$;

-- 2. The table. "slug" is the id used in the chat route
--    (/home/chat/<group>?channel=<slug>), made from the name by the app.
create table if not exists public.group_channels (
  id uuid primary key default gen_random_uuid(),
  group_id text not null,
  slug text not null,
  name text not null,
  icon text not null default '#',
  description text not null default '',
  leader_only boolean not null default false,
  created_by uuid not null default auth.uid() references auth.users (id) on delete cascade,
  created_at timestamptz not null default now(),
  unique (group_id, slug),
  -- general and announcements are built into the app
  constraint group_channels_slug_ok check (
    slug ~ '^[a-z0-9]+(-[a-z0-9]+)*$'
    and char_length(slug) <= 30
    and slug <> 'general'
  ),
  constraint group_channels_name_ok check (char_length(trim(name)) between 1 and 30),
  constraint group_channels_description_ok check (char_length(description) <= 200)
);

alter table public.group_channels enable row level security;

-- 3. RLS. Anyone who can use the group's chat sees its channels. Only the
--    group's leader can add, rename or delete one.
drop policy if exists "Members see their group's channels" on public.group_channels;
create policy "Members see their group's channels"
  on public.group_channels for select to authenticated
  using (public.can_use_group_chat(group_id));

drop policy if exists "Leaders add channels" on public.group_channels;
create policy "Leaders add channels"
  on public.group_channels for insert to authenticated
  with check (
    created_by = (select auth.uid())
    and public.is_group_leader(group_id)
  );

drop policy if exists "Leaders edit channels" on public.group_channels;
create policy "Leaders edit channels"
  on public.group_channels for update to authenticated
  using (public.is_group_leader(group_id))
  with check (public.is_group_leader(group_id));

drop policy if exists "Leaders delete channels" on public.group_channels;
create policy "Leaders delete channels"
  on public.group_channels for delete to authenticated
  using (public.is_group_leader(group_id));

-- 4. Messages can only go to a channel that exists in that group, and a
--    leader-only channel only takes messages from the leader. Restrictive, so
--    the existing "members can send" and "only leaders post announcements"
--    policies still apply on top.
create or replace function public.can_post_in_channel(gid text, ch text)
returns boolean
language sql
stable
security definer set search_path = ''
as $$
  select ch in ('general', 'announcements')
    or exists (
      select 1 from public.group_channels gc
      where gc.group_id = gid
        and gc.slug = ch
        and (not gc.leader_only or public.is_group_leader(gid))
    );
$$;

drop policy if exists "Messages go to a real channel" on public.messages;
create policy "Messages go to a real channel"
  on public.messages
  as restrictive
  for insert
  to authenticated
  with check (public.can_post_in_channel(group_id, channel));