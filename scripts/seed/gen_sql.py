"""Writes supabase/seed_example_data.sql from data/cities.json.

The SQL holds one compact row per county (its 3 towns). Postgres builds the
groups, chat messages, posts, comments and likes from the templates below,
so the file stays small even though it makes ~38,000 groups.
"""
import json, os, sys

HERE = os.path.dirname(os.path.abspath(__file__))
OUT = sys.argv[1]
cities = json.load(open(f"{HERE}/data/cities.json"))


def q(s):
    return "'" + s.replace("'", "''") + "'"


def arr(items):
    return "array[" + ", ".join(q(i) for i in items) + "]"


# ---------------------------------------------------------------- example people
# Example accounts that write the seeded messages and posts. They can't log in
# (random password). sunnyday, maplewood and bluejay already lead the 3 groups
# in src/data/groups.ts.
USERS = [
    ("sunnyday", "duck-lawyer"), ("maplewood", "duck-advocate"), ("bluejay", "duck-student"),
    ("riverstone", "duck-business"), ("pinecone88", "duck-professional"), ("harborlight", None),
    ("wildflower", "duck-student"), ("quietoak", "duck-advocate"), ("lanternfly", None),
    ("birchbark", "duck-business"), ("tidepool", "duck-lawyer"), ("meadowlark", "duck-professional"),
    ("cobblestone", None), ("juniper22", "duck-advocate"), ("saltmarsh", "duck-student"),
    ("fernhill", "duck-business"),
]

CASES = [
    # case_type (same text as sign-up), id slug, label in group/community names, filter tag
    ("Family Law", "family-law", "Family Law", "Family Law"),
    ("Custody", "custody", "Custody", "Custody"),
    ("Small claims", "small-claims", "Small Claims", "Small claims"),
    ("Housing and eviction", "housing", "Housing & Eviction", "Housing"),
]

ABOUT = {
    "Family Law": [
        "A peer group for people handling divorce, separation, or other family law cases without a lawyer. We go over forms, deadlines, and what to expect at hearings in {county}.",
        "Going through a divorce on your own? Meet others in {city} who are doing the same. Members share what worked, help each other stay organized, and talk through next steps.",
        "A friendly group for anyone with a family law case in {county}. Bring your paperwork and your questions. Members support each other from filing to the final judgment.",
    ],
    "Custody": [
        "A peer group for parents working out custody and visitation without a lawyer. Members share tips on parenting plans, mediation, and getting ready for court.",
        "For parents in {city} with a custody or visitation case. We talk through parenting schedules, mediation, and how to keep the focus on the kids.",
        "A supportive group for parents in {county} going through custody changes. Learn from people who have been to mediation and court, and leave with a plan.",
    ],
    "Small claims": [
        "A peer group for people bringing or answering a small claims case. Members help each other organize evidence, figure out serving, and practice telling their side.",
        "Have a small claims case in {county}? Meet others who are filing or defending one. We go over forms, fees, and what happens on your court date.",
        "For anyone in {city} with an unpaid debt, deposit, or damage dispute. Members share how they prepared and what the hearing was really like.",
    ],
    "Housing and eviction": [
        "A peer group for tenants facing eviction or housing problems like repairs and deposits. Members share deadlines to watch, local resources, and how they prepared for court.",
        "Got an eviction notice or a problem with your landlord? Meet other tenants in {city}. We help each other understand the papers and find free help in {county}.",
        "For renters in {county} dealing with eviction, rent increases, or unsafe conditions. Bring your notice and your questions. You don't have to figure it out alone.",
    ],
}

# Chat conversations in #general. Speakers: L = the group's leader, A/B/C = members.
CHATS = {
    "Family Law": [
        [("A", "Hi everyone! I just filed my divorce petition last week. What comes after that?"),
         ("L", "Welcome! Next is getting the other side served. We can go over the proof of service form on {day}."),
         ("B", "That step confused me too. Having a friend serve the papers made it much easier."),
         ("A", "Thank you, that helps a lot. See you all on {day}!")],
        [("B", "Has anyone done their financial disclosures yet? It's so many pages."),
         ("C", "Yes! Start with your pay stubs and bank statements. I made a checklist I can bring."),
         ("L", "Great idea. Bring the checklist on {day} and we'll go through it together."),
         ("B", "That would be amazing, thank you.")],
        [("C", "My hearing is in two weeks and I'm nervous."),
         ("A", "Totally normal. Writing down what you want to say helped me stay calm."),
         ("L", "Let's do a practice run at the end of our {day} meeting. Anyone else want a turn?"),
         ("B", "Me too please! Mine is next month.")],
    ],
    "Custody": [
        [("A", "Does anyone have a parenting plan template they liked?"),
         ("B", "The self-help center at the courthouse gave me one. It made me think about holidays and summer."),
         ("L", "I'll bring a few examples on {day} so everyone can compare."),
         ("A", "Perfect, thank you!")],
        [("C", "We have mediation next week. Any tips?"),
         ("A", "Bring your calendar and keep it about what works for the kids. That helped me a lot."),
         ("L", "Good advice. Write down your top 3 must-haves before you go."),
         ("C", "Making my list tonight. Thanks everyone.")],
        [("B", "My ex keeps changing pickup times. Is it worth keeping track?"),
         ("C", "Yes. I kept a simple log in a notebook with dates and times. It was useful later."),
         ("L", "A log is a good habit. We can talk about what to write in it on {day}."),
         ("B", "Starting one today.")],
    ],
    "Small claims": [
        [("A", "My old landlord kept my whole deposit. Is small claims worth it?"),
         ("B", "It was for me. Bring photos from move-in and move-out if you have them."),
         ("L", "We'll go over how to organize your evidence on {day}. Bring what you have."),
         ("A", "I have photos! Will bring them.")],
        [("C", "How did you all serve the other side?"),
         ("A", "I used certified mail through the court clerk. It was easy."),
         ("L", "Each county does it a little differently. Check with the {county} clerk's office."),
         ("C", "Will do, thanks.")],
        [("B", "Court date is Thursday! Any last tips?"),
         ("C", "Bring 3 copies of everything, one for you, one for the judge, one for the other side."),
         ("L", "And keep it short. Tell the judge what happened, what you want, and why. Good luck!"),
         ("B", "Thank you! I'll report back.")],
    ],
    "Housing and eviction": [
        [("A", "I got a notice on my door today. I don't know what to do."),
         ("L", "I'm sorry, that's stressful. Check the deadline on it first. Some are only a few days, so don't wait."),
         ("B", "The legal aid office in {county} helped me for free. I can share their number."),
         ("A", "Yes please. Thank you both so much.")],
        [("C", "My landlord won't fix the heater. Has anyone dealt with repairs?"),
         ("A", "Put your request in writing and keep a copy. Texts with dates helped me."),
         ("L", "We'll talk about writing repair requests on {day}. Bring any messages you've sent."),
         ("C", "Okay, I'll print them out.")],
        [("B", "Has anyone filed an answer to an eviction case?"),
         ("C", "I did. The self-help center at the courthouse walked me through the form."),
         ("L", "Good tip. The answer deadline is short, so go early if you can."),
         ("B", "Going tomorrow morning.")],
    ],
}

ANNOUNCEMENTS = [
    "Welcome to {name}! We meet {day}s at {time} at {location}. Next session is {next}.",
    "Reminder: our next session is {next} at {time}. Bring any papers you want to go over.",
    "Hi all! We're meeting {day} at {time} at {location}. New members are always welcome.",
]

# Community posts: (topic, text). Topics match POST_TOPICS in src/data/posts.ts.
POSTS = {
    "family-law": [
        ("Paperwork", "What paperwork did you need to start a divorce in {state}? I keep finding different lists online."),
        ("Serving", "Who did you get to serve your spouse? I don't have family nearby to do it."),
        ("Fees", "Did anyone get their filing fee waived? How long did it take to hear back?"),
        ("Logistics", "First time going to the {county} courthouse. Where do you park and how early should I get there?"),
        ("Other", "Six months in and I finally got my judgment. If you're just starting, it does get easier."),
        ("Paperwork", "Tip: make a copy of every single page before you file. The clerk keeps the originals."),
        ("Logistics", "Is it okay to bring my kids to the hearing, or should I find a sitter?"),
        ("Fees", "How much did copies and certified documents end up costing you in total?"),
    ],
    "custody": [
        ("Paperwork", "What did you include in your parenting plan? Trying to cover holidays and school breaks."),
        ("Logistics", "How long did custody mediation take for you? I need to plan time off work."),
        ("Other", "Co-parenting apps: has anyone used one for messages and schedules? Did it help?"),
        ("Serving", "Do I have to serve my ex again if I'm asking to change our custody order?"),
        ("Fees", "Is there a fee to file a request to change custody in {state}?"),
        ("Logistics", "Any advice for exchanges that keep getting tense? Thinking about meeting somewhere public."),
        ("Other", "Our new schedule started this week and the kids are doing great. Hang in there, everyone."),
        ("Paperwork", "How detailed should my declaration be? Mine is already 4 pages."),
    ],
    "small-claims": [
        ("Paperwork", "What evidence helped you most in small claims? Receipts, photos, texts?"),
        ("Serving", "The person I'm suing moved. How did you find an address to serve them?"),
        ("Fees", "If I win, can I get my filing fee back?"),
        ("Logistics", "How long did your small claims hearing actually last? Mine is next week in {county}."),
        ("Other", "Won my case! The judge mostly cared about my photos and the written agreement."),
        ("Paperwork", "Do I need to bring printed copies of my texts, or can I show them on my phone?"),
        ("Logistics", "Can I ask to move my court date? I have a work trip that week."),
        ("Fees", "Is it worth paying a process server, or is certified mail enough?"),
    ],
    "housing": [
        ("Paperwork", "Got an eviction notice today. What's the first thing I should do?"),
        ("Other", "Free legal aid in {county} helped me so much. Don't be afraid to call them."),
        ("Logistics", "How early should I get to court for an eviction hearing?"),
        ("Paperwork", "My landlord won't fix the mold. How do I put a repair request in writing?"),
        ("Fees", "Is there a fee to file an answer to an eviction case?"),
        ("Serving", "Do I have to serve my landlord with my answer, or does the court do it?"),
        ("Other", "Moved out and still haven't gotten my deposit back. What did you all do?"),
        ("Logistics", "Has anyone used the court's rental assistance or mediation program? Was it helpful?"),
    ],
    "general": [
        ("Other", "Not sure what kind of case I have. Where did you all start?"),
        ("Logistics", "Does the courthouse in {county} have a self-help center? What are the hours?"),
        ("Paperwork", "Any tips for keeping all my court papers organized? I'm drowning in folders."),
        ("Fees", "How do fee waivers work? Do you have to apply for each form?"),
        ("Serving", "Can a friend serve papers for me, or does it have to be a professional?"),
        ("Other", "Just wanted to say thank you to this community. Reading your posts made me feel less alone."),
        ("Logistics", "Is it worth taking the whole day off for a court date, or are they usually quick?"),
        ("Paperwork", "What's the difference between filing and serving? I keep mixing them up."),
    ],
    "divorce": [
        ("Paperwork", "Make sure to bring a copy of your paperwork. The clerk checks it at the window before you get a number."),
        ("Serving", "Is it okay to serve my divorce papers by mail, or does someone have to hand them over?"),
        ("Fees", "Does anyone know if the {county} self-help center charges for help with divorce forms?"),
        ("Logistics", "How long after filing did you get your first court date?"),
        ("Other", "Our divorce is final today. Thanks to everyone here who answered my questions."),
        ("Paperwork", "What's the easiest way to do the property and debt list? Spreadsheet?"),
        ("Logistics", "Can I do my hearing over video, or do I have to go in person?"),
        ("Fees", "Did you have to pay again to file the final paperwork?"),
    ],
}

COMMENTS = {
    "Paperwork": [
        "The self-help center at the courthouse checked mine before I filed. It saved me a second trip.",
        "Make two copies of everything. I needed the extra one more than once.",
        "I used a folder with tabs for each form. It sounds simple but it really helped.",
        "Ask the clerk if they have a checklist. Mine did and it was so useful.",
    ],
    "Serving": [
        "A friend over 18 served mine. They just had to fill out the proof of service after.",
        "I paid the sheriff's office to do it. It cost a bit but I didn't have to worry about it.",
        "Don't forget to file the proof of service afterward! I almost missed that step.",
        "Check your court's website. The rules on who can serve were listed there.",
    ],
    "Fees": [
        "I got a fee waiver. The form was short and I heard back in about a week.",
        "Ask about a fee waiver at the clerk's window. I didn't know it existed until someone told me.",
        "Copies added up for me too. The library was cheaper than the courthouse.",
        "Keep your receipts. You might be able to ask for some costs back.",
    ],
    "Logistics": [
        "Get there at least 30 minutes early. Security lines can be slow in the morning.",
        "Bring something to read. I waited almost two hours before my case was called.",
        "There's usually street parking a few blocks away that's cheaper than the garage.",
        "Write down your case number and courtroom before you go. It makes check-in quicker.",
    ],
    "Other": [
        "Thank you for sharing this. It really helps to hear from someone who's been through it.",
        "Same here. You're not alone in this!",
        "Congrats! That's such a relief.",
        "Our local group talked about this last week. Come to a meeting if you can!",
    ],
}

SCHEDULES = []
DAYS = [("Monday", "Mon", "Nov 2", "Nov 16"), ("Tuesday", "Tue", "Nov 3", "Nov 17"),
        ("Wednesday", "Wed", "Nov 4", "Nov 18"), ("Thursday", "Thu", "Nov 5", "Nov 19")]
TIMES = [("6pm", "6:00 pm"), ("6:30pm", "6:30 pm"), ("7pm", "7:00 pm"), ("5:30pm", "5:30 pm")]
for d in DAYS:
    for t in TIMES:
        SCHEDULES.append(d + t)
for t in [("10am", "10:00 am"), ("11am", "11:00 am")]:
    SCHEDULES.append(("Saturday", "Sat", "Nov 7", "Nov 21") + t)

# Groups already in src/data/groups.ts: they get seeded chat messages too, but
# aren't added to the groups table (the app has them built in).
BUILT_IN = [
    ("palo-alto-divorce", "Palo Alto Divorce", "Family Law", "Palo Alto", "Santa Clara County", "California", "sunnyday", "Tuesday", "7pm", "Mitchell Park Library, Palo Alto", "Nov 17"),
    ("san-jose-family-law", "San Jose Family Law", "Family Law", "San Jose", "Santa Clara County", "California", "maplewood", "Wednesday", "6pm", "Dr. Martin Luther King Jr. Library, San Jose", "Nov 18"),
    ("mountain-view-divorce", "Mountain View Divorce", "Family Law", "Mountain View", "Santa Clara County", "California", "bluejay", "Thursday", "6:30pm", "Mountain View Public Library, Mountain View", "Nov 19"),
]

L = []
w = L.append
w("""-- Example data for Amicus: groups in 3 towns of every US county for every case
-- type, plus their chat messages, and posts/comments/likes for every statewide
-- community. Generated by a script from US Census data (2024 town populations;
-- the 3 biggest towns per county). Meeting places are examples, not real bookings.
--
-- Run it once in the Supabase SQL editor (Run). It is safe to run again: it
-- removes the old example rows first. To remove everything it added, run
-- supabase/remove_example_data.sql.
--
-- Makes: ~37,700 groups, ~189,000 chat messages, ~1,500 posts, ~3,000 comments,
-- and 16 example accounts (they can't log in).

begin;
set local statement_timeout = '15min';

-- 1. The groups table. The app reads it on Search (by state + county) and
--    for the groups you joined. Everyone can read it; only the seed writes it.
create table if not exists public.groups (
  id text primary key,
  name text not null,
  state text not null,           -- "California"
  county text not null,          -- "Santa Clara County" (same names as sign-up)
  city text not null,
  case_type text not null,       -- "Family Law", "Custody", "Small claims", "Housing and eviction"
  tag text not null,             -- filter chip on Search
  schedule_short text not null,  -- "7pm Tuesdays"
  schedule_long text not null,   -- "Tuesdays · 7:00 pm"
  location text not null,
  address text not null,
  member_count int not null,
  leader text not null,          -- username of the leader
  about text not null,
  photo text not null,           -- "courthouse", "san-jose" or "mountain-view" (assets/images)
  first_session text not null,   -- "Nov 3, 7pm"
  sessions jsonb not null,       -- [{"id": "...", "label": "Tue, Nov 3"}, ...]
  created_at timestamptz not null default now()
);
create index if not exists groups_state_county_idx on public.groups (state, county);
alter table public.groups enable row level security;
drop policy if exists "Anyone can read groups" on public.groups;
create policy "Anyone can read groups" on public.groups
  for select to anon, authenticated using (true);

-- Same as step 1 of supabase/announcements.sql, in case that wasn't run yet.
alter table public.messages add column if not exists channel text not null default 'general';
""")

# --- users
w("-- 2. Example accounts. The ids are fixed so running this again finds them.")
w("create temporary table seed_users (n int primary key, id uuid, username text, avatar text) on commit drop;")
w("insert into seed_users values")
w(",\n".join(
    f"  ({i}, '00000000-0000-4000-a000-{i + 1:012d}', {q(u)}, {q(a) if a else 'null'})"
    for i, (u, a) in enumerate(USERS)) + ";")
w("""
do $$
declare taken text;
begin
  select string_agg(p.username, ', ') into taken
  from public.profiles p join seed_users s on s.username = p.username
  where p.id <> s.id;
  if taken is not null then
    raise exception 'These example usernames are already used by real accounts: %. Rename them in seed_users at the top of this file and run again.', taken;
  end if;
end $$;

insert into auth.users (
  instance_id, id, aud, role, email, encrypted_password, email_confirmed_at,
  raw_app_meta_data, raw_user_meta_data, created_at, updated_at,
  confirmation_token, recovery_token, email_change_token_new, email_change
)
select '00000000-0000-0000-0000-000000000000', id, 'authenticated', 'authenticated',
  'example+' || username || '@amicus.invalid',
  extensions.crypt(gen_random_uuid()::text, extensions.gen_salt('bf')), now(),
  '{"provider":"email","providers":["email"]}', jsonb_build_object('username', username),
  now(), now(), '', '', '', ''
from seed_users
on conflict (id) do nothing;

-- Your sign-up trigger probably made these already; this fills any gaps.
insert into public.profiles (id, username)
select id, username from seed_users
on conflict (id) do update set username = excluded.username;
update public.profiles p set avatar = s.avatar from seed_users s where p.id = s.id;

-- 3. Clear old example rows (only ones written by the example accounts).
delete from public.comment_likes where user_id in (select id from seed_users)
  or comment_id in (select id from public.post_comments where user_id in (select id from seed_users)
    or post_id in (select id from public.posts where user_id in (select id from seed_users)));
delete from public.post_comments where user_id in (select id from seed_users)
  or post_id in (select id from public.posts where user_id in (select id from seed_users));
delete from public.post_likes where user_id in (select id from seed_users)
  or post_id in (select id from public.posts where user_id in (select id from seed_users));
delete from public.saved_posts where post_id in (select id from public.posts where user_id in (select id from seed_users));
delete from public.posts where user_id in (select id from seed_users);
delete from public.messages where user_id in (select id from seed_users);
""")

# --- templates
w("-- 4. Templates")
w("create temporary table seed_cases (case_type text, slug text, label text, tag text, about text[], n int) on commit drop;")
w("insert into seed_cases values")
w(",\n".join(f"  ({q(c)}, {q(s)}, {q(lbl)}, {q(t)}, {arr(ABOUT[c])}, {i})" for i, (c, s, lbl, t) in enumerate(CASES)) + ";")
w("create temporary table seed_schedules (n int, day text, short_day text, first_date text, second_date text, time_short text, time_long text) on commit drop;")
w("insert into seed_schedules values")
w(",\n".join(f"  ({i}, {q(a)}, {q(b)}, {q(c)}, {q(d)}, {q(e)}, {q(f)})" for i, (a, b, c, d, e, f) in enumerate(SCHEDULES)) + ";")
w("create temporary table seed_chat (case_type text, script int, line int, speaker text, body text) on commit drop;")
w("insert into seed_chat values")
w(",\n".join(f"  ({q(c)}, {si}, {li}, {q(sp)}, {q(t)})"
             for c, scripts in CHATS.items() for si, s in enumerate(scripts) for li, (sp, t) in enumerate(s)) + ";")
w("create temporary table seed_posts (slug text, n int, topic text, body text) on commit drop;")
w("insert into seed_posts values")
w(",\n".join(f"  ({q(s)}, {i}, {q(tp)}, {q(t)})" for s, ps in POSTS.items() for i, (tp, t) in enumerate(ps)) + ";")
w("create temporary table seed_comments (topic text, n int, body text) on commit drop;")
w("insert into seed_comments values")
w(",\n".join(f"  ({q(tp)}, {i}, {q(t)})" for tp, cs in COMMENTS.items() for i, t in enumerate(cs)) + ";")

# --- towns
w("""
-- 5. The 3 towns of every county. side = '' for a real town; 'Downtown',
--    'Westside' or 'Eastside' when a county has fewer than 3 towns, so the
--    extra groups meet in another part of its main town.""")
w("create temporary table seed_towns (state text, abbr text, county text, n int, city text, side text) on commit drop;")
SIDE = {"": "", "North": "Downtown", "South": "Westside", "East": "Eastside"}
rows = []
for c in cities:
    for i, (city, side) in enumerate(c["cities"]):
        rows.append(f"({q(c['state'])},{q(c['abbr'])},{q(c['county'])},{i},{q(city)},{q(SIDE[side])})")
for start in range(0, len(rows), 1000):
    w("insert into seed_towns values\n" + ",\n".join(rows[start:start + 1000]) + ";")

w("""
-- A number from 0 to n-1 that's always the same for the same text.
create or replace function pg_temp.pick(t text, n int) returns int language sql immutable as
$$ select (abs(hashtext(t)::bigint) % n)::int $$;

-- 6. Groups: every town x every case type.
create temporary table seed_groups on commit drop as
select
  lower(regexp_replace(t.abbr || '-' || t.county || '-' || t.side || '-' || t.city || '-' || c.slug,
    '[^A-Za-z0-9]+', '-', 'g')) as id,
  trim(t.side || ' ' || t.city) || ' ' || c.label as name,
  t.state, t.abbr, t.county, t.city, t.side, c.case_type, c.tag, c.about, c.n as case_n
from seed_towns t cross join seed_cases c;
-- The 3 groups already built into the app.
delete from seed_groups where name in ('Palo Alto Divorce', 'San Jose Family Law', 'Mountain View Divorce');

alter table seed_groups add column s int, add column leader text, add column location text;
update seed_groups g set
  s = pg_temp.pick(g.id || 's', 18),
  leader = (select username from seed_users where n = pg_temp.pick(g.id || 'l', 16)),
  location = case
    when g.side <> '' then
      (array[g.side || ' Community Center', g.side || ' Branch Library', g.side || ' Neighborhood Center'])[1 + pg_temp.pick(g.id || 'v', 3)] || ', ' || g.city
    else
      (array[g.city || ' Public Library', g.city || ' Community Center', g.city || ' Civic Center',
             g.county || ' Law Library', 'Family Resource Center'])[1 + pg_temp.pick(g.id || 'v', case when g.case_type in ('Family Law', 'Custody') then 5 else 4 end)] || ', ' || g.city
  end;

insert into public.groups (id, name, state, county, city, case_type, tag, schedule_short,
  schedule_long, location, address, member_count, leader, about, photo, first_session, sessions)
select g.id, g.name, g.state, g.county, g.city, g.case_type, g.tag,
  sc.time_short || ' ' || sc.day || 's',
  sc.day || 's · ' || sc.time_long,
  g.location,
  g.city || ', ' || g.abbr,
  5 + pg_temp.pick(g.id || 'm', 24),
  g.leader,
  replace(replace(g.about[1 + pg_temp.pick(g.id || 'a', 3)], '{city}', g.city), '{county}', g.county),
  (array['courthouse', 'san-jose', 'mountain-view'])[1 + pg_temp.pick(g.id || 'p', 3)],
  sc.first_date || ', ' || sc.time_short,
  jsonb_build_array(
    jsonb_build_object('id', g.id || '-1', 'label', sc.short_day || ', ' || sc.first_date),
    jsonb_build_object('id', g.id || '-2', 'label', sc.short_day || ', ' || sc.second_date))
from seed_groups g join seed_schedules sc on sc.n = g.s
on conflict (id) do update set
  name = excluded.name, state = excluded.state, county = excluded.county, city = excluded.city,
  case_type = excluded.case_type, tag = excluded.tag, schedule_short = excluded.schedule_short,
  schedule_long = excluded.schedule_long, location = excluded.location, address = excluded.address,
  member_count = excluded.member_count, leader = excluded.leader, about = excluded.about,
  photo = excluded.photo, first_session = excluded.first_session, sessions = excluded.sessions;

-- 7. Chat messages. Your tables may have triggers that fill in user_id and
--    username from the logged-in user. There is no logged-in user here, so
--    they're paused while the example rows go in (and turned back on below).
alter table public.messages disable trigger user;
alter table public.posts disable trigger user;
alter table public.post_comments disable trigger user;

create temporary table seed_chat_groups on commit drop as
select g.id, g.name, g.case_type, g.city, g.county, g.leader, sc.day, sc.time_short, g.location,
  sc.short_day || ', ' || sc.second_date as next_session
from seed_groups g join seed_schedules sc on sc.n = g.s;""")
w("insert into seed_chat_groups values\n" + ",\n".join(
    f"  ({q(i)}, {q(n)}, {q(c)}, {q(ci)}, {q(co)}, {q(ld)}, {q(d)}, {q(t)}, {q(lo)}, {q(nx)})"
    for i, n, c, ci, co, st, ld, d, t, lo, nx in BUILT_IN) + ";")
w("""
-- #general: one short conversation per group, a few days ago.
insert into public.messages (group_id, channel, user_id, username, text, created_at)
select g.id, 'general', u.id, u.username,
  replace(replace(replace(m.body, '{day}', g.day), '{county}', g.county), '{city}', g.city),
  now() - make_interval(days => 1 + pg_temp.pick(g.id || 'd', 6), hours => pg_temp.pick(g.id || 'h', 10))
    + make_interval(mins => m.line * (3 + pg_temp.pick(g.id || 'g', 20)))
from seed_chat_groups g
join seed_chat m on m.case_type = g.case_type and m.script = pg_temp.pick(g.id || 'c', 3)
join seed_users u on u.username = case m.speaker when 'L' then g.leader
  else (select username from seed_users where n = ((select n from seed_users where username = g.leader) + 1 +
        case m.speaker when 'A' then 0 when 'B' then 5 else 10 end) % 16) end;

-- #announcements: one message from the leader.
insert into public.messages (group_id, channel, user_id, username, text, created_at)
select g.id, 'announcements', u.id, u.username,""")
w("  replace(replace(replace(replace(replace((" + arr(ANNOUNCEMENTS) + ")[1 + pg_temp.pick(g.id || 'n', 3)],")
w("""    '{name}', g.name), '{day}', g.day), '{time}', g.time_short), '{location}', g.location), '{next}', g.next_session),
  now() - make_interval(days => 7 + pg_temp.pick(g.id || 'd', 6))
from seed_chat_groups g join seed_users u on u.username = g.leader;

-- 8. Community posts. Community ids match src/data/communities.ts:
--    "<state>-<case>" like "new-york-custody", plus "<state>-general", plus
--    "california-divorce". 6 posts each, from different example accounts.
create temporary table seed_communities on commit drop as
select lower(regexp_replace(s.state, '[^A-Za-z0-9]+', '-', 'g')) || '-' || k.slug as id,
  s.state, k.slug
from (select distinct state from seed_towns) s
cross join (select slug from seed_cases union all select 'general') k
union all select 'california-divorce', 'California', 'divorce';

create temporary table seed_new_posts on commit drop as
select c.id as group_id, p.topic, p.n,
  replace(replace(p.body, '{state}', c.state), '{county}',
    (select county from seed_towns t where t.state = c.state and t.n = 0
     order by hashtext(c.id || p.n || t.county) limit 1)) as content,
  (select id from seed_users where n = (pg_temp.pick(c.id, 16) + p.n * 3) % 16) as user_id,
  now() - make_interval(days => p.n * 2 + pg_temp.pick(c.id || p.n, 3), hours => pg_temp.pick(c.id || p.n || 'h', 20)) as created_at,
  row_number() over (partition by c.id order by hashtext(c.id || p.n)) as rank
from seed_communities c join seed_posts p on p.slug = c.slug;
delete from seed_new_posts where rank > 6;

with inserted as (
  insert into public.posts (group_id, user_id, username, content, topic, created_at)
  select p.group_id, p.user_id, u.username, p.content, p.topic, p.created_at
  from seed_new_posts p join seed_users u on u.id = p.user_id
  returning id, user_id, topic, created_at
)
select count(*) from inserted;

-- 9. 1 to 3 comments per post, from other example accounts.
insert into public.post_comments (post_id, user_id, username, content, created_at)
select p.id, u.id, u.username, c.body,
  p.created_at + make_interval(hours => k * 2 + 1)
from public.posts p
cross join generate_series(1, 3) k
join seed_users au on au.id = p.user_id
join seed_users u on u.n = (au.n + k * 4) % 16
join seed_comments c on c.topic = p.topic and c.n = (pg_temp.pick(p.id::text, 4) + k) % 4
where p.user_id in (select id from seed_users)
  and k <= 1 + pg_temp.pick(p.id::text || 'k', 3);

-- 10. Likes, from other example accounts.
insert into public.post_likes (post_id, user_id)
select p.id, u.id
from public.posts p join seed_users au on au.id = p.user_id
cross join generate_series(1, 9) k
join seed_users u on u.n = (au.n + k) % 16
where k <= pg_temp.pick(p.content || p.group_id || p.created_at::text, 10)
on conflict do nothing;

insert into public.comment_likes (comment_id, user_id)
select c.id, u.id
from public.post_comments c join seed_users au on au.id = c.user_id
cross join generate_series(1, 4) k
join seed_users u on u.n = (au.n + k * 3) % 16
where c.user_id in (select id from seed_users) and k <= pg_temp.pick(c.id::text, 5)
on conflict do nothing;

alter table public.messages enable trigger user;
alter table public.posts enable trigger user;
alter table public.post_comments enable trigger user;

commit;

-- Check what it made:
select (select count(*) from public.groups) as groups,
  (select count(*) from public.messages where user_id in (select id from auth.users where email like 'example+%@amicus.invalid')) as messages,
  (select count(*) from public.posts where user_id in (select id from auth.users where email like 'example+%@amicus.invalid')) as posts;
""")

open(OUT, "w").write("\n".join(L))
print("wrote", OUT, os.path.getsize(OUT) // 1024, "KB", file=sys.stderr)
