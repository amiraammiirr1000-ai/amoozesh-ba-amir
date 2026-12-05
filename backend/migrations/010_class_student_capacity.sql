-- Migration 010: enforce the teacher's class-student capacity during invite-code enrollment.
-- Capacity is per class; a teacher's active subscription determines the limit.
create or replace function public.join_class_by_code(p_code text)
returns uuid
language plpgsql
security definer
set search_path = public
as $$
declare
  v_class_id uuid;
  v_teacher_id uuid;
  v_teacher_role text;
  v_teacher_status text;
  v_limits jsonb;
  v_limit integer;
  v_count integer;
begin
  if auth.uid() is null
     or public.current_role() <> 'student'
     or not public.is_approved() then
    raise exception 'برای عضویت باید با حساب فعال دانش‌آموز وارد شوید.';
  end if;

  -- Lock the class row so simultaneous joins cannot exceed its capacity.
  select c.id, c.teacher_id
    into v_class_id, v_teacher_id
  from public.classes c
  where c.invite_code = upper(btrim(coalesce(p_code, '')))
  for update;

  if v_class_id is null then
    raise exception 'کد کلاس معتبر نیست.';
  end if;

  -- Rejoining an existing class must remain idempotent and must not fail at capacity.
  if exists (
    select 1 from public.class_members m
    where m.class_id = v_class_id and m.student_id = auth.uid()
  ) then
    return v_class_id;
  end if;

  select p.role, p.approval_status
    into v_teacher_role, v_teacher_status
  from public.profiles p
  where p.id = v_teacher_id;

  if v_teacher_status is distinct from 'approved'
     or v_teacher_role not in ('teacher', 'admin') then
    raise exception 'این کلاس متعلق به آموزگار تأییدشده نیست.';
  end if;

  -- The central administrator is not restricted by a consumer subscription.
  if v_teacher_role = 'admin' then
    v_limit := -1;
  else
    select sp.limits
      into v_limits
    from public.user_subscriptions us
    join public.subscription_plans sp on sp.code = us.plan_code
    where us.user_id = v_teacher_id
      and us.status = 'active'
      and us.starts_at <= now()
      and (us.ends_at is null or us.ends_at > now())
    order by us.ends_at desc nulls first
    limit 1;

    if not found then
      select limits into v_limits
      from public.subscription_plans
      where code = 'free';
    end if;

    v_limit := coalesce((v_limits ->> 'class_students')::integer, 0);
  end if;

  if v_limit <> -1 then
    select count(*)::integer
      into v_count
    from public.class_members
    where class_id = v_class_id;

    if v_count >= v_limit then
      raise exception 'ظرفیت دانش‌آموزان این کلاس در طرح اشتراک معلم تکمیل شده است.';
    end if;
  end if;

  insert into public.class_members(class_id, student_id)
  values (v_class_id, auth.uid())
  on conflict (class_id, student_id) do nothing;

  return v_class_id;
end;
$$;

revoke all on function public.join_class_by_code(text) from public;
grant execute on function public.join_class_by_code(text) to authenticated;

comment on function public.join_class_by_code(text) is
'Enrolls an approved student by invite code while enforcing the owning teacher subscription class_students capacity. Existing memberships are idempotent.';
