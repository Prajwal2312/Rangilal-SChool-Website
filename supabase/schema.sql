-- Run this once in Supabase: SQL Editor -> New query -> Run
create table news(id uuid primary key default gen_random_uuid(),title text not null,title_ne text,body text,body_ne text,kind text default 'Notice',date date default current_date,created_at timestamptz default now());
create table faculty(id uuid primary key default gen_random_uuid(),name text not null,name_ne text,role text,role_ne text,subject text,subject_ne text,sort int default 0);
create table gallery(id uuid primary key default gen_random_uuid(),caption text,caption_ne text,path text not null,created_at timestamptz default now());
create table enquiries(id uuid primary key default gen_random_uuid(),student text not null check(length(student)<=100),grade text,guardian text not null check(length(guardian)<=100),phone text not null check(length(phone) between 5 and 20),email text check(length(email)<=120),message text check(length(message)<=1000),created_at timestamptz default now());
create table admins(user_id uuid primary key references auth.users on delete cascade);

create function is_admin() returns boolean language sql security definer stable as
$$ select exists(select 1 from admins where user_id=auth.uid()) $$;

do $$ declare t text; begin
 foreach t in array array['news','faculty','gallery'] loop
  execute format('alter table %I enable row level security',t);
  execute format('create policy "public read" on %I for select using (true)',t);
  execute format('create policy "admin write" on %I for all using (is_admin()) with check (is_admin())',t);
 end loop; end $$;

alter table enquiries enable row level security;
create policy "anyone can send" on enquiries for insert to anon,authenticated with check (true);
create policy "admin reads" on enquiries for select using (is_admin());
create policy "admin deletes" on enquiries for delete using (is_admin());
alter table admins enable row level security;
create policy "see own row" on admins for select using (user_id=auth.uid());

insert into storage.buckets(id,name,public) values('gallery','gallery',true) on conflict do nothing;
create policy "admin uploads" on storage.objects for insert with check (bucket_id='gallery' and is_admin());
create policy "admin removes" on storage.objects for delete using (bucket_id='gallery' and is_admin());

insert into news(title,title_ne,body,kind,date) values
('Admissions open for the new academic session','नयाँ शैक्षिक सत्रका लागि भर्ना खुला','Admission forms for Grades 1-10 are available from the school office.','Notice',current_date),
('Annual Sports Week','वार्षिक खेलकुद साता','Football, volleyball, kabaddi and athletics for all grades.','Event',current_date+30);
insert into faculty(name,name_ne,role,role_ne,subject,sort) values('Ghanshyam Kurmi','घनश्याम कुर्मी','Head Teacher','प्रधानाध्यापक','Administration',1);

-- AFTER creating your admin user (Authentication -> Users -> Add user), run:
-- insert into admins(user_id) select id from auth.users where email='YOUR-EMAIL';
