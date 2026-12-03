-- Phone OTP profiles: safe, idempotent migration for existing installations.
begin;
alter table public.profiles add column if not exists username text;
alter table public.profiles add column if not exists email text;
alter table public.profiles add column if not exists phone text;

update public.profiles p
set email = coalesce(p.email, u.email),
    phone = coalesce(p.phone, u.phone)
from auth.users u
where u.id = p.id;

update public.profiles
set username = 'user_' || substr(replace(id::text,'-',''),1,12)
where username is null or btrim(username) = '';

create unique index if not exists profiles_username_ci_uidx
on public.profiles (lower(username));
create index if not exists profiles_phone_idx on public.profiles(phone);

create or replace function public.handle_new_user()
returns trigger language plpgsql security definer set search_path = public
as $$
declare
  requested_role text;
  requested_username text;
  requested_name text;
begin
  requested_role := coalesce(new.raw_user_meta_data->>'requested_role','student');
  if requested_role not in ('teacher','student') then requested_role := 'student'; end if;

  requested_username := lower(btrim(coalesce(new.raw_user_meta_data->>'username','')));
  if requested_username = '' then
    requested_username := 'user_' || substr(replace(new.id::text,'-',''),1,12);
  end if;
  if requested_username !~ '^[a-z0-9_]{3,24}$' then
    raise exception 'آیدی باید ۳ تا ۲۴ حرف انگلیسی، عدد یا زیرخط باشد.';
  end if;

  requested_name := coalesce(
    nullif(btrim(new.raw_user_meta_data->>'display_name'),''),
    nullif(split_part(coalesce(new.email,''),'@',1),''),
    nullif(new.phone,''),
    'کاربر'
  );

  insert into public.profiles(id, display_name, username, email, phone, role, approval_status)
  values (
    new.id,
    requested_name,
    requested_username,
    new.email,
    new.phone,
    requested_role,
    case when requested_role = 'teacher' then 'pending' else 'approved' end
  );
  return new;
exception when unique_violation then
  raise exception 'این آیدی قبلاً انتخاب شده است؛ آیدی دیگری انتخاب کن.';
end;
$$;

drop trigger if exists on_auth_user_created_amir on auth.users;
create trigger on_auth_user_created_amir after insert on auth.users
for each row execute procedure public.handle_new_user();
commit;
