-- ════════════════════════════════════════════════════════════════
-- SUPABASE SQL — RUN IN SQL EDITOR
-- ════════════════════════════════════════════════════════════════
-- This script fixes missing profiles for already-signed-up users
-- and ensures the profile creation trigger works correctly.

-- 1. Re-create the handle_new_user trigger properly
create or replace function public.handle_new_user()
returns trigger language plpgsql security definer
set search_path = public as $$
begin
  insert into public.profiles (id, name, email, role)
  values (
    new.id,
    coalesce(new.raw_user_meta_data->>'name',
             split_part(new.email, '@', 1)),
    new.email,
    coalesce(new.raw_user_meta_data->>'role', 'candidate')
  )
  on conflict (id) do update set
    name       = coalesce(excluded.name, profiles.name),
    email      = excluded.email,
    role       = coalesce(excluded.role, profiles.role),
    updated_at = now();
  return new;
end;
$$;

-- 2. Drop if exists then create trigger
drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute procedure public.handle_new_user();

-- 3. Backfill profiles for existing users who signed up already
insert into public.profiles (id, name, email, role)
select
  id,
  coalesce(raw_user_meta_data->>'name', split_part(email, '@', 1)),
  email,
  coalesce(raw_user_meta_data->>'role', 'candidate')
from auth.users
on conflict (id) do update set
  name  = excluded.name,
  email = excluded.email;

-- 4. Verify profiles were created
select id, name, email, role from public.profiles;

-- ════════════════════════════════════════════════════════════════
-- DEVELOPMENT NOTE:
-- Make sure Supabase email confirmation is OFF for development:
-- Dashboard → Authentication → Settings → "Enable email confirmations" → OFF
-- ════════════════════════════════════════════════════════════════
