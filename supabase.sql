-- BikeFit Lab V1.1: isolated table in existing Supabase project.
-- Does not change Endurance Lab tables or authentication settings.
begin;
create table if not exists public.bikefit_lab_items (
  user_id uuid not null references auth.users(id) on delete cascade default auth.uid(),
  item_key text not null check (length(item_key) between 1 and 300),
  payload jsonb not null check (jsonb_typeof(payload) = 'object'),
  revision bigint not null default 1 check (revision > 0),
  deleted boolean not null default false,
  updated_at timestamptz not null default now(),
  primary key(user_id,item_key)
);
alter table public.bikefit_lab_items enable row level security;
revoke all on table public.bikefit_lab_items from public, anon, authenticated;
grant select, insert, update on table public.bikefit_lab_items to authenticated;
drop policy if exists bikefit_select_own on public.bikefit_lab_items;
create policy bikefit_select_own on public.bikefit_lab_items for select to authenticated using ((select auth.uid()) = user_id);
drop policy if exists bikefit_insert_own on public.bikefit_lab_items;
create policy bikefit_insert_own on public.bikefit_lab_items for insert to authenticated with check ((select auth.uid()) = user_id and revision = 1);
drop policy if exists bikefit_update_own on public.bikefit_lab_items;
create policy bikefit_update_own on public.bikefit_lab_items for update to authenticated using ((select auth.uid()) = user_id) with check ((select auth.uid()) = user_id);
-- Force monotonic revisions and server timestamps; client checks the previous revision.
create or replace function public.bikefit_lab_revision() returns trigger
language plpgsql set search_path = '' as $$
begin
  if new.user_id <> old.user_id or new.item_key <> old.item_key then
    raise exception 'BikeFit item identity cannot change';
  end if;
  new.revision := old.revision + 1;
  new.updated_at := now();
  return new;
end;
$$;
drop trigger if exists bikefit_lab_revision_trigger on public.bikefit_lab_items;
create trigger bikefit_lab_revision_trigger before update on public.bikefit_lab_items
for each row execute function public.bikefit_lab_revision();
commit;
