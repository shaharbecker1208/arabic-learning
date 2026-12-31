-- How many accounts were opened in the last hour. The sign-up function stops at a limit, so a script cannot flood the project.
create function public.recent_signups() returns integer language sql stable security definer set search_path = '' as
$$ select count(*)::int from auth.users where created_at > now() - interval '1 hour' $$;
revoke all on function public.recent_signups() from public, anon, authenticated;
grant execute on function public.recent_signups() to service_role;
