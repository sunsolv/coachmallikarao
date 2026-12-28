-- The private answers page (/answers/). People listed in "admins" can read what visitors sent and mark it as replied, and nothing else:
-- they cannot change or delete an answer. Someone who can sign in but is not listed sees nothing.
create table public.admins (user_id text primary key references auth."user"(id) on delete cascade);
alter table public.admins enable row level security;
create policy "admins_see_self" on public.admins for select to authenticated using (user_id = (select auth.uid()));
grant select on public.admins to authenticated;

alter table public.contact_messages add column replied_at timestamptz;
alter table public.inneredge_applications add column replied_at timestamptz;
alter table public.speak_registrations add column replied_at timestamptz;

create policy "admins_read" on public.contact_messages for select to authenticated using (exists (select 1 from public.admins a where a.user_id = (select auth.uid())));
create policy "admins_read" on public.inneredge_applications for select to authenticated using (exists (select 1 from public.admins a where a.user_id = (select auth.uid())));
create policy "admins_read" on public.speak_registrations for select to authenticated using (exists (select 1 from public.admins a where a.user_id = (select auth.uid())));

create policy "admins_mark" on public.contact_messages for update to authenticated using (exists (select 1 from public.admins a where a.user_id = (select auth.uid()))) with check (true);
create policy "admins_mark" on public.inneredge_applications for update to authenticated using (exists (select 1 from public.admins a where a.user_id = (select auth.uid()))) with check (true);
create policy "admins_mark" on public.speak_registrations for update to authenticated using (exists (select 1 from public.admins a where a.user_id = (select auth.uid()))) with check (true);

grant select on public.contact_messages, public.inneredge_applications, public.speak_registrations to authenticated;
grant update (replied_at) on public.contact_messages, public.inneredge_applications, public.speak_registrations to authenticated;
