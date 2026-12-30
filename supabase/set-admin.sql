-- Grant the Mummud admin panel to an existing Supabase Auth account.
--
-- Run this in Supabase Dashboard -> SQL Editor, after the account has signed up
-- and confirmed its email. Replace the email below if you use a different one.
-- app_metadata is server-controlled; regular users cannot edit it with the anon key.

update auth.users
set raw_app_meta_data = coalesce(raw_app_meta_data, '{}'::jsonb) || '{"role":"admin"}'::jsonb
where lower(email) = lower('ronan.soot@gmail.com');

-- Verify the result: role should be "admin".
select id, email, raw_app_meta_data ->> 'role' as mummud_role
from auth.users
where lower(email) = lower('ronan.soot@gmail.com');

-- To revoke later, remove the role, then sign out and back in:
-- update auth.users
-- set raw_app_meta_data = coalesce(raw_app_meta_data, '{}'::jsonb) - 'role'
-- where lower(email) = lower('ronan.soot@gmail.com');
