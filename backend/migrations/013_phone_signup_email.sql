-- Persist the email supplied during phone-based signup in the public profile.
begin;

update public.profiles p
set email = coalesce(p.email, u.email, nullif(lower(btrim(u.raw_user_meta_data->>'email')), ''))
from auth.users u
where u.id = p.id
  and p.email is null;

create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
declare
  requested_role text;
  requested_username text;
  requested_name text;
  requested_email text;
  requested_phone text;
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
  requested_phone := coalesce(new.phone, nullif(btrim(new.raw_user_meta_data->>'phone'),''));
  requested_email := coalesce(
    nullif(lower(btrim(new.raw_user_meta_data->>'email')),''),
    nullif(lower(btrim(new.email)),'')
  );

  insert into public.profiles(id, display_name, username, email, phone, role, approval_status)
  values (
    new.id,
    requested_name,
    requested_username,
    requested_email,
    requested_phone,
    requested_role,
    case when requested_role = 'teacher' then 'pending' else 'approved' end
  );
  return new;
exception when unique_violation then
  raise exception 'این آیدی قبلاً انتخاب شده است؛ آیدی دیگری انتخاب کن.';
end;
$$;

commit;
