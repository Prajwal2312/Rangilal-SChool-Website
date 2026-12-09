-- Shree Rangilal Secondary School — Digital Transformation Additive Migration
-- Safe to run once in Supabase SQL Editor. Does NOT delete existing tables or data.

-- ============================================================================
-- 1. SMART DIGITAL NOTICE BOARD (Extend existing public.news safely)
-- ============================================================================
alter table public.news
  add column if not exists priority text default 'normal' check (priority in ('normal', 'important', 'urgent')),
  add column if not exists status text default 'published' check (status in ('draft', 'published', 'archived')),
  add column if not exists deadline date,
  add column if not exists expires_at date;

-- Update public read policy so visitors see published notices while admins see all statuses
drop policy if exists "public read" on public.news;
create policy "public read" on public.news
  for select
  using (coalesce(status, 'published') = 'published' or is_admin());

-- ============================================================================
-- 2. SCHOOL HISTORY TIMELINE (public.timeline_events)
-- ============================================================================
create table if not exists public.timeline_events (
  id uuid primary key default gen_random_uuid(),
  year_bs text not null,
  year_ad text,
  title text not null,
  title_ne text,
  description text,
  description_ne text,
  category text not null default 'Milestone' check (category in ('Establishment', 'Academic', 'Infrastructure', 'Achievement', 'Milestone')),
  sort int default 0,
  created_at timestamptz default now()
);

alter table public.timeline_events enable row level security;

drop policy if exists "public read" on public.timeline_events;
create policy "public read" on public.timeline_events
  for select using (true);

drop policy if exists "admin write" on public.timeline_events;
create policy "admin write" on public.timeline_events
  for all using (is_admin()) with check (is_admin());

insert into public.timeline_events (year_bs, year_ad, title, title_ne, description, description_ne, category, sort)
select
  '2016 BS',
  '1959/1960 AD',
  'Foundation of Shree Rangilal Secondary School',
  'श्री रंगीलाल माध्यमिक विद्यालयको स्थापना',
  'Established in Shivraj-11, Kapilvastu to provide accessible community education for rural families.',
  'ग्रामीण समुदायका बालबालिकालाई सुलभ र गुणस्तरीय शिक्षा प्रदान गर्न कपिलवस्तुको शिवराज–११ मा विद्यालयको स्थापना।',
  'Establishment',
  1
where not exists (select 1 from public.timeline_events);

-- ============================================================================
-- 3. STUDENT ACHIEVEMENT CENTRE (public.achievements)
-- ============================================================================
create table if not exists public.achievements (
  id uuid primary key default gen_random_uuid(),
  title text not null,
  title_ne text,
  category text not null default 'Academic Excellence' check (
    category in (
      'Academic Excellence',
      'Sports',
      'Cultural Activities',
      'Competitions',
      'Creative Arts',
      'Student Projects',
      'Awards and Recognition'
    )
  ),
  year_bs text,
  description text,
  description_ne text,
  photo_path text,
  guardian_consent boolean not null default false,
  created_at timestamptz default now()
);

alter table public.achievements enable row level security;

drop policy if exists "public read consented" on public.achievements;
create policy "public read consented" on public.achievements
  for select using (guardian_consent = true or is_admin());

drop policy if exists "admin write" on public.achievements;
create policy "admin write" on public.achievements
  for all using (is_admin()) with check (is_admin());

-- ============================================================================
-- 4. ROLE-BASED PORTALS (Parent, Student & Teacher)
-- ============================================================================
create table if not exists public.user_profiles (
  user_id uuid primary key references auth.users on delete cascade,
  role text not null check (role in ('admin', 'teacher', 'parent', 'student')),
  full_name text not null,
  full_name_ne text,
  phone text,
  subject text,
  subject_ne text,
  created_at timestamptz default now()
);

create table if not exists public.classes (
  id uuid primary key default gen_random_uuid(),
  grade text not null,
  section text default 'A',
  teacher_id uuid references public.user_profiles(user_id) on delete set null,
  academic_year text default '2083 BS',
  created_at timestamptz default now()
);

create table if not exists public.students (
  id uuid primary key default gen_random_uuid(),
  user_id uuid references auth.users on delete set null,
  roll_no text,
  full_name text not null,
  full_name_ne text,
  class_id uuid references public.classes(id) on delete set null,
  guardian_name text,
  created_at timestamptz default now()
);

create table if not exists public.parent_students (
  parent_user_id uuid not null references auth.users on delete cascade,
  student_id uuid not null references public.students(id) on delete cascade,
  primary key (parent_user_id, student_id)
);

create table if not exists public.attendance (
  id uuid primary key default gen_random_uuid(),
  student_id uuid not null references public.students(id) on delete cascade,
  date date not null default current_date,
  status text not null check (status in ('present', 'absent', 'late')),
  remarks text,
  marked_by uuid references auth.users on delete set null,
  created_at timestamptz default now(),
  unique (student_id, date)
);

create table if not exists public.homework (
  id uuid primary key default gen_random_uuid(),
  class_id uuid not null references public.classes(id) on delete cascade,
  subject text not null,
  title text not null,
  title_ne text,
  description text,
  due_date date,
  teacher_id uuid references auth.users on delete set null,
  created_at timestamptz default now()
);

create table if not exists public.exam_schedules (
  id uuid primary key default gen_random_uuid(),
  class_id uuid not null references public.classes(id) on delete cascade,
  exam_name text not null,
  subject text not null,
  exam_date date not null,
  start_time text default '10:30 AM',
  room text,
  created_at timestamptz default now()
);

create table if not exists public.student_grades (
  id uuid primary key default gen_random_uuid(),
  student_id uuid not null references public.students(id) on delete cascade,
  exam_name text not null,
  subject text not null,
  marks_obtained numeric not null,
  max_marks numeric not null default 100,
  grade_letter text,
  remarks text,
  recorded_by uuid references auth.users on delete set null,
  created_at timestamptz default now()
);

create table if not exists public.learning_resources (
  id uuid primary key default gen_random_uuid(),
  class_id uuid references public.classes(id) on delete cascade,
  subject text not null,
  title text not null,
  title_ne text,
  description text,
  resource_url text not null,
  uploaded_by uuid references auth.users on delete set null,
  created_at timestamptz default now()
);

-- Security-definer helper functions for strict portal RLS
create or replace function public.is_teacher() returns boolean
language sql security definer stable as
$$ select exists(select 1 from public.user_profiles where user_id = auth.uid() and role = 'teacher') $$;

create or replace function public.is_teacher_of_class(c_id uuid) returns boolean
language sql security definer stable as
$$ select exists(select 1 from public.classes where id = c_id and teacher_id = auth.uid()) $$;

create or replace function public.is_parent_of_student(s_id uuid) returns boolean
language sql security definer stable as
$$ select exists(select 1 from public.parent_students where parent_user_id = auth.uid() and student_id = s_id) $$;

create or replace function public.is_student_self(s_id uuid) returns boolean
language sql security definer stable as
$$ select exists(select 1 from public.students where id = s_id and user_id = auth.uid()) $$;

create or replace function public.can_access_class(c_id uuid) returns boolean
language sql security definer stable as
$$
  select
    is_admin()
    or is_teacher_of_class(c_id)
    or exists(
      select 1 from public.students s
      where s.class_id = c_id
        and (s.user_id = auth.uid() or is_parent_of_student(s.id))
    )
$$;

-- Enable RLS across all portal tables
alter table public.user_profiles enable row level security;
alter table public.classes enable row level security;
alter table public.students enable row level security;
alter table public.parent_students enable row level security;
alter table public.attendance enable row level security;
alter table public.homework enable row level security;
alter table public.exam_schedules enable row level security;
alter table public.student_grades enable row level security;
alter table public.learning_resources enable row level security;

-- user_profiles policies
drop policy if exists "read own or admin" on public.user_profiles;
create policy "read own or admin" on public.user_profiles
  for select using (user_id = auth.uid() or is_admin());
drop policy if exists "admin write" on public.user_profiles;
create policy "admin write" on public.user_profiles
  for all using (is_admin()) with check (is_admin());

-- classes policies
drop policy if exists "portal read classes" on public.classes;
create policy "portal read classes" on public.classes
  for select using (can_access_class(id));
drop policy if exists "admin write" on public.classes;
create policy "admin write" on public.classes
  for all using (is_admin()) with check (is_admin());

-- students policies
drop policy if exists "portal read students" on public.students;
create policy "portal read students" on public.students
  for select using (
    is_admin()
    or user_id = auth.uid()
    or is_parent_of_student(id)
    or is_teacher_of_class(class_id)
  );
drop policy if exists "admin write" on public.students;
create policy "admin write" on public.students
  for all using (is_admin()) with check (is_admin());

-- parent_students policies
drop policy if exists "read parent links" on public.parent_students;
create policy "read parent links" on public.parent_students
  for select using (parent_user_id = auth.uid() or is_admin());
drop policy if exists "admin write" on public.parent_students;
create policy "admin write" on public.parent_students
  for all using (is_admin()) with check (is_admin());

-- attendance policies
drop policy if exists "read attendance" on public.attendance;
create policy "read attendance" on public.attendance
  for select using (
    is_admin()
    or is_student_self(student_id)
    or is_parent_of_student(student_id)
    or exists (select 1 from public.students s where s.id = student_id and is_teacher_of_class(s.class_id))
  );
drop policy if exists "teacher or admin write attendance" on public.attendance;
create policy "teacher or admin write attendance" on public.attendance
  for all using (
    is_admin()
    or exists (select 1 from public.students s where s.id = student_id and is_teacher_of_class(s.class_id))
  )
  with check (
    is_admin()
    or exists (select 1 from public.students s where s.id = student_id and is_teacher_of_class(s.class_id))
  );

-- homework policies
drop policy if exists "read homework" on public.homework;
create policy "read homework" on public.homework
  for select using (can_access_class(class_id));
drop policy if exists "teacher or admin write homework" on public.homework;
create policy "teacher or admin write homework" on public.homework
  for all using (is_admin() or is_teacher_of_class(class_id))
  with check (is_admin() or is_teacher_of_class(class_id));

-- exam_schedules policies
drop policy if exists "read exam schedules" on public.exam_schedules;
create policy "read exam schedules" on public.exam_schedules
  for select using (can_access_class(class_id));
drop policy if exists "admin or teacher write exam schedules" on public.exam_schedules;
create policy "admin or teacher write exam schedules" on public.exam_schedules
  for all using (is_admin() or is_teacher_of_class(class_id))
  with check (is_admin() or is_teacher_of_class(class_id));

-- student_grades policies
drop policy if exists "read student grades" on public.student_grades;
create policy "read student grades" on public.student_grades
  for select using (
    is_admin()
    or is_student_self(student_id)
    or is_parent_of_student(student_id)
    or exists (select 1 from public.students s where s.id = student_id and is_teacher_of_class(s.class_id))
  );
drop policy if exists "teacher or admin write grades" on public.student_grades;
create policy "teacher or admin write grades" on public.student_grades
  for all using (
    is_admin()
    or exists (select 1 from public.students s where s.id = student_id and is_teacher_of_class(s.class_id))
  )
  with check (
    is_admin()
    or exists (select 1 from public.students s where s.id = student_id and is_teacher_of_class(s.class_id))
  );

-- learning_resources policies
drop policy if exists "read learning resources" on public.learning_resources;
create policy "read learning resources" on public.learning_resources
  for select using (class_id is null or can_access_class(class_id));
drop policy if exists "teacher or admin write resources" on public.learning_resources;
create policy "teacher or admin write resources" on public.learning_resources
  for all using (is_admin() or is_teacher_of_class(class_id))
  with check (is_admin() or is_teacher_of_class(class_id));
