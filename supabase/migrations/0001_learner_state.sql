-- One progress document per learner. The client merges devices (see src/state.ts merge()).
create table public.learner_state (
  user_id uuid primary key default auth.uid() references auth.users(id) on delete cascade,
  state jsonb not null default '{}'::jsonb check (pg_column_size(state) < 262144),
  updated_at timestamptz not null default now()
);
alter table public.learner_state enable row level security;
revoke all on public.learner_state from anon, authenticated;
grant select, insert, update, delete on public.learner_state to authenticated;
create policy "read own" on public.learner_state for select to authenticated using ((select auth.uid()) = user_id);
create policy "insert own" on public.learner_state for insert to authenticated with check ((select auth.uid()) = user_id);
create policy "update own" on public.learner_state for update to authenticated using ((select auth.uid()) = user_id) with check ((select auth.uid()) = user_id);
create policy "delete own" on public.learner_state for delete to authenticated using ((select auth.uid()) = user_id);
