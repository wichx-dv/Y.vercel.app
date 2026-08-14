-- รันสคริปต์นี้ทั้งหมดใน Supabase Dashboard > SQL Editor (โปรเจกต์ใหม่จะไม่มีตารางเหล่านี้)

create table if not exists users (
  id bigint generated always as identity primary key,
  name text not null,
  username text not null unique,
  password_hash text not null,
  is_admin boolean not null default false,
  created_at timestamptz not null default now()
);

create table if not exists settings (
  key text primary key,
  value text not null
);

insert into settings (key, value) values
  ('amount_per_person', '0'),
  ('promptpay_id', ''),
  ('promptpay_owner_name', '')
on conflict (key) do nothing;

create table if not exists payments (
  id bigint generated always as identity primary key,
  user_id bigint not null references users(id) on delete cascade,
  year int not null,
  month int not null, -- 1-12
  amount numeric not null default 0,
  status text not null default 'unpaid' check (status in ('unpaid', 'pending_review', 'paid')),
  slip_path text,
  submitted_at timestamptz,
  confirmed_at timestamptz,
  confirmed_by bigint references users(id),
  created_at timestamptz not null default now(),
  unique (user_id, year, month)
);

create table if not exists sessions (
  token text primary key,
  user_id bigint not null references users(id) on delete cascade,
  expires_at timestamptz not null,
  created_at timestamptz not null default now()
);

-- หมายเหตุ: โปรเจกต์นี้ใช้ตัว server (service role key) เป็นตัวเข้าถึงฐานข้อมูลเสมอ
-- (auth เขียนเอง ไม่ผ่าน Supabase Auth) จึงปิด RLS ไว้เพื่อความง่าย เพราะ service role key
-- จะข้าม RLS อยู่แล้ว และ key ตัวนี้ไม่เคยถูกส่งไปที่ฝั่งเบราว์เซอร์
alter table users disable row level security;
alter table settings disable row level security;
alter table payments disable row level security;
alter table sessions disable row level security;

-- ไปที่ Storage > Create a new bucket ตั้งชื่อ "slips" แล้วเลือก Private (ไม่ Public)
-- ไม่ต้องรัน SQL เพิ่มสำหรับ storage เพราะฝั่ง server จะใช้ service role key เข้าถึง bucket โดยตรง
