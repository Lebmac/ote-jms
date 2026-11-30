-- Fieldwork pilot: identity, multi-role membership and client register.
-- Run with `supabase db push` or paste into the Supabase SQL editor.

create extension if not exists pgcrypto;

create table public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  display_name text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table public.roles (
  id uuid primary key default gen_random_uuid(),
  name text not null unique check (name ~ '^[a-z][a-z0-9_]*$'),
  label text not null,
  description text,
  created_at timestamptz not null default now()
);

create table public.user_roles (
  user_id uuid not null references public.profiles(id) on delete cascade,
  role_id uuid not null references public.roles(id) on delete cascade,
  assigned_at timestamptz not null default now(),
  assigned_by uuid references auth.users(id),
  primary key (user_id, role_id)
);

insert into public.roles (name, label, description) values
  ('admin', 'Administrator', 'Manages users, roles and all workspace data.'),
  ('client_manager', 'Client manager', 'Creates and maintains client records.'),
  ('commercial', 'Commercial', 'Future access to pricing, quotes and purchasing.'),
  ('delivery', 'Delivery', 'Future access to work orders, deliverables and technical queries.'),
  ('viewer', 'Viewer', 'Read-only workspace access.')
on conflict (name) do nothing;

create sequence public.client_ssid_seq start with 1001;

create table public.clients (
  id uuid primary key default gen_random_uuid(),
  ssid text not null unique default ('CL-' || lpad(nextval('public.client_ssid_seq')::text, 6, '0')),
  client_name text not null check (char_length(trim(client_name)) between 1 and 160),
  client_type text check (client_type is null or char_length(client_type) <= 80),
  status text not null default 'active' check (status in ('active', 'prospect', 'on_hold', 'archived')),
  notes text check (notes is null or char_length(notes) <= 1000),

  -- Reserved for a future phase. Keep null during the pilot; the UI does not expose them.
  contact_name text,
  contact_email text,
  contact_phone text,

  created_by uuid not null default auth.uid() references auth.users(id),
  updated_by uuid not null default auth.uid() references auth.users(id),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

comment on table public.clients is 'Pilot client register. Do not populate contact fields until the privacy review is complete.';
comment on column public.clients.ssid is 'Automatically generated stable system identifier.';
comment on column public.clients.contact_name is 'Reserved; must remain null during the pilot.';
comment on column public.clients.contact_email is 'Reserved; must remain null during the pilot.';
comment on column public.clients.contact_phone is 'Reserved; must remain null during the pilot.';

create index clients_name_idx on public.clients using btree (lower(client_name));
create index clients_status_idx on public.clients (status);
create index clients_updated_at_idx on public.clients (updated_at desc);
create index user_roles_user_id_idx on public.user_roles (user_id);

create or replace function public.set_updated_at()
returns trigger
language plpgsql
security invoker
set search_path = ''
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

create or replace function public.protect_client_system_fields()
returns trigger
language plpgsql
security invoker
set search_path = ''
as $$
begin
  if new.ssid is distinct from old.ssid or new.created_at is distinct from old.created_at or new.created_by is distinct from old.created_by then
    raise exception 'System-managed client fields cannot be changed';
  end if;
  new.updated_by = auth.uid();
  return new;
end;
$$;

create trigger profiles_set_updated_at before update on public.profiles
for each row execute function public.set_updated_at();

create trigger clients_set_updated_at before update on public.clients
for each row execute function public.set_updated_at();

create trigger clients_protect_system_fields before update on public.clients
for each row execute function public.protect_client_system_fields();

create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
declare
  viewer_role_id uuid;
begin
  insert into public.profiles (id, display_name)
  values (new.id, coalesce(new.raw_user_meta_data ->> 'full_name', split_part(new.email, '@', 1)));

  select id into viewer_role_id from public.roles where name = 'viewer';
  insert into public.user_roles (user_id, role_id, assigned_by)
  values (new.id, viewer_role_id, new.id)
  on conflict do nothing;
  return new;
end;
$$;

create trigger on_auth_user_created
after insert on auth.users
for each row execute function public.handle_new_user();

create or replace function public.has_role(required_role text)
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select exists (
    select 1
    from public.user_roles ur
    join public.roles r on r.id = ur.role_id
    where ur.user_id = auth.uid() and r.name = required_role
  );
$$;

grant execute on function public.has_role(text) to authenticated;

alter table public.profiles enable row level security;
alter table public.roles enable row level security;
alter table public.user_roles enable row level security;
alter table public.clients enable row level security;

create policy "Profiles are visible to authenticated users"
on public.profiles for select to authenticated using (true);

create policy "Users can update their own profile"
on public.profiles for update to authenticated using (id = auth.uid()) with check (id = auth.uid());

create policy "Roles are visible to authenticated users"
on public.roles for select to authenticated using (true);

create policy "Users can see their own role memberships"
on public.user_roles for select to authenticated using (user_id = auth.uid() or public.has_role('admin'));

create policy "Admins can assign role memberships"
on public.user_roles for insert to authenticated with check (public.has_role('admin'));

create policy "Admins can remove role memberships"
on public.user_roles for delete to authenticated using (public.has_role('admin'));

create policy "Authenticated users can read clients"
on public.clients for select to authenticated using (true);

create policy "Client managers can create clients"
on public.clients for insert to authenticated
with check ((public.has_role('admin') or public.has_role('client_manager')) and created_by = auth.uid());

create policy "Client managers can update clients"
on public.clients for update to authenticated
using (public.has_role('admin') or public.has_role('client_manager'))
with check (public.has_role('admin') or public.has_role('client_manager'));

create policy "Client managers can delete clients"
on public.clients for delete to authenticated
using (public.has_role('admin') or public.has_role('client_manager'));

grant usage on sequence public.client_ssid_seq to authenticated;
grant select on public.roles, public.user_roles, public.profiles, public.clients to authenticated;
grant insert, update, delete on public.clients to authenticated;
grant update on public.profiles to authenticated;
grant insert, delete on public.user_roles to authenticated;

-- Pilot guardrail: even privileged API users cannot populate contact fields.
create or replace function public.enforce_pilot_data_boundary()
returns trigger
language plpgsql
security invoker
set search_path = ''
as $$
begin
  if new.contact_name is not null or new.contact_email is not null or new.contact_phone is not null then
    raise exception 'Contact details are disabled during the pilot';
  end if;
  return new;
end;
$$;

create trigger clients_pilot_data_boundary
before insert or update on public.clients
for each row execute function public.enforce_pilot_data_boundary();
