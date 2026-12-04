-- Removes everything supabase/seed_example_data.sql added. Run in the
-- Supabase SQL editor. Real users' posts, messages and comments stay.

begin;

create temporary table seed_ids on commit drop as
select id from auth.users where email like 'example+%@amicus.invalid';

delete from public.comment_likes where user_id in (select id from seed_ids)
  or comment_id in (select id from public.post_comments where user_id in (select id from seed_ids)
    or post_id in (select id from public.posts where user_id in (select id from seed_ids)));
delete from public.post_comments where user_id in (select id from seed_ids)
  or post_id in (select id from public.posts where user_id in (select id from seed_ids));
delete from public.post_likes where user_id in (select id from seed_ids)
  or post_id in (select id from public.posts where user_id in (select id from seed_ids));
delete from public.saved_posts where post_id in (select id from public.posts where user_id in (select id from seed_ids));
delete from public.posts where user_id in (select id from seed_ids);
delete from public.messages where user_id in (select id from seed_ids);
delete from public.group_members where user_id in (select id from seed_ids);
delete from public.profiles where id in (select id from seed_ids);
delete from auth.users where id in (select id from seed_ids);

-- People who joined an example group are taken out of it too.
delete from public.group_members where group_id in (select id from public.groups);
drop table if exists public.groups;

commit;
