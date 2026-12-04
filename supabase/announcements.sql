-- Leaders' announcements: run this once in the Supabase SQL editor.

-- 1. Which channel each message is in. Existing messages become #general.
alter table public.messages
  add column if not exists channel text not null default 'general';

create index if not exists messages_group_channel_created_idx
  on public.messages (group_id, channel, created_at desc);

-- 2. Only a group's leader can post in #announcements.
-- "as restrictive" means this is checked on top of the existing insert policy
-- (you still have to be a member), so that policy doesn't need to change.
-- Same leader rule as the app (src/context/UserContext.tsx): you lead a group
-- you started (new_group_name is set), or one you accepted.
drop policy if exists "Only leaders post announcements" on public.messages;
create policy "Only leaders post announcements"
  on public.messages
  as restrictive
  for insert
  to authenticated
  with check (
    channel <> 'announcements'
    or exists (
      select 1
      from public.leader_applications la
      where la.user_id = auth.uid()
        and la.group_id = messages.group_id
        and (
          la.status = 'accepted'
          or (la.new_group_name is not null and la.status = 'approved')
        )
    )
  );
