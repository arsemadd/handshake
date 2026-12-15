-- Fix: digest(text, unknown) does not exist on Supabase
-- Run this in SQL Editor, then refresh the portal link.
-- Existing generated links keep working (hash matches Node).

create extension if not exists pgcrypto with schema extensions;

create or replace function public.portal_hash_token(p_token text)
returns text
language sql
immutable
set search_path = public, extensions
as $$
  select encode(digest(convert_to(p_token, 'UTF8'), 'sha256'::text), 'hex');
$$;

revoke all on function public.portal_hash_token(text) from public;
grant execute on function public.portal_hash_token(text) to anon, authenticated;
