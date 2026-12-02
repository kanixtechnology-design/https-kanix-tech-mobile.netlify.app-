-- Run this once in Supabase: SQL Editor > New query > paste > Run
create table if not exists appointments (
  id uuid primary key default gen_random_uuid(),
  created_at timestamptz not null default now(),
  customer_name text not null,
  phone text not null,
  email text not null,
  iphone_model text not null,
  repair text not null,
  address text not null,
  problem text,
  appt_date date not null,
  appt_time text not null,
  status text not null default 'confirmed' check (status in ('confirmed','completed','cancelled'))
);

-- The database itself blocks double bookings: only one confirmed appointment per slot.
create unique index if not exists one_confirmed_per_slot
  on appointments (appt_date, appt_time) where status = 'confirmed';

create table if not exists contact_messages (
  id uuid primary key default gen_random_uuid(),
  created_at timestamptz not null default now(),
  name text not null,
  phone text,
  email text,
  message text not null
);

-- Lock the tables from the public internet. Only the server (service key) can read/write.
alter table appointments enable row level security;
alter table contact_messages enable row level security;
