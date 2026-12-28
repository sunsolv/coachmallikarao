-- Answers sent from the public forms. Visitors (anon) can add a row and nothing else:
-- there is no select, update or delete grant or policy, so no answers can be read from the site.
-- Column grants keep id and created_at out of visitors' hands; length checks limit abuse.

create table public.contact_messages (
  id         bigint generated always as identity primary key,
  created_at timestamptz not null default now(),
  topic      text not null check (length(topic) between 1 and 100),
  name       text not null check (length(trim(name)) between 1 and 200),
  phone      text not null check (length(phone) between 7 and 30),
  email      text not null check (length(email) <= 254 and email like '%_@_%'),
  message    text not null check (length(trim(message)) between 1 and 5000),
  -- Only asked on the organisation enquiry form.
  company    text check (length(company) <= 200),
  role       text check (length(role) <= 200),
  size       text check (length(size) <= 50)
);

create table public.inneredge_applications (
  id           bigint generated always as identity primary key,
  created_at   timestamptz not null default now(),
  full_name    text not null check (length(trim(full_name)) between 1 and 200),
  email        text not null check (length(email) <= 254 and email like '%_@_%'),
  mobile       text not null check (length(mobile) between 7 and 30),
  location     text not null check (length(location) between 1 and 200),
  contact_by   text not null check (length(contact_by) between 1 and 50),
  profile_url  text not null check (length(profile_url) between 1 and 500),
  about        text not null check (length(about) between 1 and 5000),
  role         text not null check (length(role) between 1 and 100),
  experience   text not null check (length(experience) between 1 and 100),
  revenue      text not null check (length(revenue) between 1 and 100),
  notes        text check (length(notes) <= 5000),
  goal         text not null check (length(goal) between 1 and 5000),
  tried_so_far text not null check (length(tried_so_far) between 1 and 5000),
  urgency      text not null check (length(urgency) between 1 and 100),
  readiness    text not null check (length(readiness) between 1 and 300),
  timeline     text not null check (length(timeline) between 1 and 100)
);

create table public.speak_registrations (
  id         bigint generated always as identity primary key,
  created_at timestamptz not null default now(),
  full_name  text not null check (length(trim(full_name)) between 1 and 200),
  whatsapp   text not null check (length(whatsapp) between 7 and 30),
  purpose    text not null check (length(purpose) between 1 and 5000),
  -- The 30 self-assessment scores, in the order the statements are shown.
  ratings    smallint[] not null check (cardinality(ratings) = 30 and array_position(ratings, null) is null and 1 <= all (ratings) and 5 >= all (ratings)),
  payment    text not null check (length(payment) between 1 and 500),
  agreement  text not null check (length(agreement) between 1 and 200)
);

alter table public.contact_messages enable row level security;
alter table public.inneredge_applications enable row level security;
alter table public.speak_registrations enable row level security;

create policy "visitors_send" on public.contact_messages for insert to anon with check (true);
create policy "visitors_send" on public.inneredge_applications for insert to anon with check (true);
create policy "visitors_send" on public.speak_registrations for insert to anon with check (true);

grant insert (topic, name, phone, email, message, company, role, size) on public.contact_messages to anon;
grant insert (full_name, email, mobile, location, contact_by, profile_url, about, role, experience, revenue, notes, goal, tried_so_far, urgency, readiness, timeline) on public.inneredge_applications to anon;
grant insert (full_name, whatsapp, purpose, ratings, payment, agreement) on public.speak_registrations to anon;
