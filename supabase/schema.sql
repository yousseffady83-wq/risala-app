-- =========================================================
-- رسالة للأقلية المهتمة - قاعدة بيانات Supabase
-- شغّل الملف ده كله مرة واحدة من: Supabase Dashboard > SQL Editor
-- =========================================================

-- 1) جدول الملفات الشخصية (بيتعمل تلقائياً مع كل مستخدم جديد)
create table if not exists public.profiles (
  id uuid primary key references auth.users (id) on delete cascade,
  display_name text check (char_length(display_name) <= 60),
  is_admin boolean not null default false,
  created_at timestamptz not null default now()
);

-- دالة بتعرف لو المستخدم الحالي مشرف
create or replace function public.is_admin()
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select coalesce((select is_admin from public.profiles where id = auth.uid()), false);
$$;

-- إنشاء profile تلقائياً عند التسجيل
create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  insert into public.profiles (id, display_name)
  values (new.id, left(coalesce(new.raw_user_meta_data ->> 'display_name', split_part(new.email, '@', 1)), 60));
  return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();

-- 2) المقالات (المشرفين بس يكتبوا، الكل يقرا)
create table if not exists public.articles (
  id bigint generated always as identity primary key,
  title text not null check (char_length(title) between 1 and 200),
  summary text check (char_length(summary) <= 500),
  body text not null,
  cover_url text,
  author_id uuid references public.profiles (id) on delete set null default auth.uid(),
  published boolean not null default true,
  created_at timestamptz not null default now()
);
create index if not exists articles_created_at_idx on public.articles (created_at desc);

-- 3) المنشورات (أي مستخدم مسجّل يقدر ينشر)
create table if not exists public.posts (
  id bigint generated always as identity primary key,
  author_id uuid not null references public.profiles (id) on delete cascade default auth.uid(),
  content text not null check (char_length(btrim(content)) between 1 and 2000),
  created_at timestamptz not null default now()
);
create index if not exists posts_created_at_idx on public.posts (created_at desc);

-- =========================================================
-- Row Level Security
-- =========================================================
alter table public.profiles enable row level security;
alter table public.articles enable row level security;
alter table public.posts    enable row level security;

-- profiles: الكل يشوف الأسماء، وكل واحد يعدّل اسمه بس (مش is_admin)
drop policy if exists "profiles are public" on public.profiles;
create policy "profiles are public" on public.profiles
  for select using (true);

drop policy if exists "users update own profile" on public.profiles;
create policy "users update own profile" on public.profiles
  for update to authenticated
  using (id = auth.uid()) with check (id = auth.uid());

revoke update on public.profiles from anon, authenticated;
grant update (display_name) on public.profiles to authenticated;

-- articles
drop policy if exists "published articles are public" on public.articles;
create policy "published articles are public" on public.articles
  for select using (published or public.is_admin());

drop policy if exists "admins insert articles" on public.articles;
create policy "admins insert articles" on public.articles
  for insert to authenticated with check (public.is_admin());

drop policy if exists "admins update articles" on public.articles;
create policy "admins update articles" on public.articles
  for update to authenticated using (public.is_admin()) with check (public.is_admin());

drop policy if exists "admins delete articles" on public.articles;
create policy "admins delete articles" on public.articles
  for delete to authenticated using (public.is_admin());

-- posts
drop policy if exists "posts are public" on public.posts;
create policy "posts are public" on public.posts
  for select using (true);

drop policy if exists "users create own posts" on public.posts;
create policy "users create own posts" on public.posts
  for insert to authenticated with check (author_id = auth.uid());

drop policy if exists "users update own posts" on public.posts;
create policy "users update own posts" on public.posts
  for update to authenticated using (author_id = auth.uid()) with check (author_id = auth.uid());

drop policy if exists "owner or admin deletes posts" on public.posts;
create policy "owner or admin deletes posts" on public.posts
  for delete to authenticated using (author_id = auth.uid() or public.is_admin());

-- =========================================================
-- بعد ما تعمل حسابك من التطبيق، خلّي نفسك مشرف علشان تقدر تكتب مقالات:
--   update public.profiles set is_admin = true
--   where id = (select id from auth.users where email = 'YOUR-EMAIL@example.com');
-- =========================================================
