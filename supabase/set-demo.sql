-- Prepare the shared tester demo account.
--
-- 1. In Supabase Dashboard -> Authentication -> Users -> Add user, create:
--      email:    demo@kuhukadusidmummud.site
--      password: MummudDemo123!
--    Turn on "Auto Confirm User" (or confirm the email another way).
-- 2. Run this file in SQL Editor.
--
-- The account gets the "demo" role: it can use the scanner's clickable test
-- codes, but it does not see the admin panel. These credentials are public and
-- meant for testers; do not reuse them for a real account.

update auth.users
set raw_app_meta_data = coalesce(raw_app_meta_data, '{}'::jsonb) || '{"role":"demo"}'::jsonb
where lower(email) = lower('demo@kuhukadusidmummud.site');

update public.profiles
set name = 'Demokasutaja'
where lower(email) = lower('demo@kuhukadusidmummud.site');

-- Start the shared demo with two finds, like the local demo account. The
-- existing add_scan_to_collection trigger updates profiles.collection.
insert into public.scans (user_id, insect_id, source)
select p.id, s.id, 'demo'
from public.profiles p
join public.insects s on s.id in ('mustlaik-apollo', 'rohe-vesihobu')
where lower(p.email) = lower('demo@kuhukadusidmummud.site')
  and not exists (
    select 1 from public.scans x where x.user_id = p.id and x.insect_id = s.id
  );

-- Verify: expect mummud_role = demo and a two-item collection.
select u.id, u.email, u.raw_app_meta_data ->> 'role' as mummud_role, p.collection
from auth.users u
join public.profiles p on p.id = u.id
where lower(u.email) = lower('demo@kuhukadusidmummud.site');
