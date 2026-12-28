-- Say in both halves of the rule that only admins may mark an answer (before, only the first half did).
alter policy "admins_mark" on public.contact_messages with check (exists (select 1 from public.admins a where a.user_id = (select auth.uid())));
alter policy "admins_mark" on public.inneredge_applications with check (exists (select 1 from public.admins a where a.user_id = (select auth.uid())));
alter policy "admins_mark" on public.speak_registrations with check (exists (select 1 from public.admins a where a.user_id = (select auth.uid())));
