-- Someone signed in to the answers page is no longer "anon", so the public forms refused them. Let them send a form like any visitor.
alter policy "visitors_send" on public.contact_messages to anon, authenticated;
alter policy "visitors_send" on public.inneredge_applications to anon, authenticated;
alter policy "visitors_send" on public.speak_registrations to anon, authenticated;
grant insert (topic, name, phone, email, message, company, role, size) on public.contact_messages to authenticated;
grant insert (full_name, email, mobile, location, contact_by, profile_url, about, role, experience, revenue, notes, goal, tried_so_far, urgency, readiness, timeline) on public.inneredge_applications to authenticated;
grant insert (full_name, whatsapp, purpose, ratings, payment, agreement) on public.speak_registrations to authenticated;
