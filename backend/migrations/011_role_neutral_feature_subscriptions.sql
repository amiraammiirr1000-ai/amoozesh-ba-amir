-- Migration 011: one role-neutral subscription catalogue with feature-based access.
-- Teacher/student capabilities remain role-based; subscription eligibility is identical for both roles.
alter table public.subscription_plans
  add column if not exists features jsonb not null default '{}'::jsonb;

update public.subscription_plans
set
  features = case code
    when 'free' then '{
      "sample_content": true,
      "basic_dictionary": true,
      "basic_practice": true
    }'::jsonb
    when 'pro' then '{
      "sample_content": true,
      "learning_content": true,
      "worksheets": true,
      "flashcards": true,
      "dictionary": true,
      "assessments": true,
      "class_management": true,
      "progress_tracking": true,
      "offline_resources": true,
      "learning_tools": true,
      "teacher_tools": true,
      "student_tools": true
    }'::jsonb
    when 'complete' then '{
      "sample_content": true,
      "learning_content": true,
      "worksheets": true,
      "flashcards": true,
      "dictionary": true,
      "assessments": true,
      "class_management": true,
      "progress_tracking": true,
      "offline_resources": true,
      "learning_tools": true,
      "teacher_tools": true,
      "student_tools": true,
      "ai_tutor": true,
      "online_classroom": true,
      "advanced_tools": true,
      "full_library": true,
      "priority_support": true
    }'::jsonb
    else '{}'::jsonb
  end,
  -- Legacy quota consumers are retained as compatibility APIs only.
  -- No feature is restricted by per-day/per-month counters after this migration.
  limits = jsonb_build_object(
    'ai_requests_daily', -1,
    'online_sessions_monthly', -1,
    'online_quizzes_monthly', -1,
    'pdf_downloads_monthly', -1,
    'worksheet_exports_monthly', -1,
    'teacher_classes', -1,
    'class_students', -1
  );

create or replace function public.get_my_subscription_status()
returns jsonb
language plpgsql
stable
security definer
set search_path = public
as $$
declare
  uid uuid := auth.uid();
  pc text := 'free';
  pt text := 'رایگان';
  ps text := 'free';
  pe timestamptz;
  feature_set jsonb;
begin
  if uid is null then raise exception 'authentication required'; end if;

  select s.plan_code, p.title, s.status, s.ends_at, p.features
    into pc, pt, ps, pe, feature_set
  from public.user_subscriptions s
  join public.subscription_plans p on p.code = s.plan_code
  where s.user_id = uid
    and s.status = 'active'
    and (s.ends_at is null or s.ends_at > now())
    and s.starts_at <= now()
  order by s.ends_at desc nulls first
  limit 1;

  if not found then
    select title, features into pt, feature_set
    from public.subscription_plans where code = 'free';
    pc := 'free'; ps := 'free'; pe := null;
  end if;

  return jsonb_build_object(
    'plan', pc,
    'plan_title', pt,
    'status', ps,
    'period_end', pe,
    'features', coalesce(feature_set, '{}'::jsonb),
    'role_neutral', true
  );
end;
$$;

create or replace function public.subscription_feature_key(p_feature text)
returns text
language sql
immutable
as $$
  select case p_feature
    when 'ai_requests_daily' then 'ai_tutor'
    when 'online_sessions_monthly' then 'online_classroom'
    when 'online_quizzes_monthly' then 'assessments'
    when 'pdf_downloads_monthly' then 'learning_content'
    when 'worksheet_exports_monthly' then 'worksheets'
    when 'teacher_classes' then 'class_management'
    when 'class_students' then 'class_management'
    else p_feature
  end;
$$;

create or replace function public.has_subscription_access(p_feature text)
returns boolean
language plpgsql
stable
security definer
set search_path = public
as $$
declare
  uid uuid := auth.uid();
  active_features jsonb;
  feature_key text;
begin
  if uid is null then return false; end if;
  if public.current_role() = 'admin' then return true; end if;
  if p_feature is null or p_feature !~ '^[a-z0-9_]{2,64}$' then return false; end if;

  feature_key := public.subscription_feature_key(p_feature);

  select sp.features into active_features
  from public.user_subscriptions us
  join public.subscription_plans sp on sp.code = us.plan_code
  where us.user_id = uid
    and us.status = 'active'
    and us.starts_at <= now()
    and (us.ends_at is null or us.ends_at > now())
  order by us.ends_at desc nulls first
  limit 1;

  if not found then
    select features into active_features
    from public.subscription_plans where code = 'free';
  end if;

  return coalesce((active_features ->> feature_key)::boolean, false);
end;
$$;

-- Backward-compatible RPC name: it now checks access and never increments usage.
create or replace function public.consume_subscription_entitlement(p_feature text)
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select public.has_subscription_access(p_feature);
$$;

-- Remove the old attempt counter trigger, then replace it with a true feature-access check.
drop trigger if exists trg_consume_online_quiz_attempt_quota on public.online_quiz_attempts;
drop function if exists public.consume_online_quiz_attempt_quota();

create or replace function public.enforce_online_quiz_publish_access()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  if new.is_published and (
    tg_op = 'INSERT'
    or (tg_op = 'UPDATE' and old.is_published is distinct from true)
  ) then
    if not public.has_subscription_access('assessments') then
      raise exception 'برای انتشار آزمون آنلاین، اشتراک حرفه‌ای یا کامل لازم است.';
    end if;
  end if;
  return new;
end;
$$;

drop trigger if exists trg_consume_online_quiz_publish_quota on public.online_quizzes;
drop trigger if exists trg_enforce_online_quiz_publish_access on public.online_quizzes;
create trigger trg_enforce_online_quiz_publish_access
before insert or update of is_published on public.online_quizzes
for each row execute function public.enforce_online_quiz_publish_access();

create or replace function public.enforce_online_quiz_attempt_access()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  if not public.has_subscription_access('assessments') then
    raise exception 'برای شرکت در آزمون آنلاین، اشتراک حرفه‌ای یا کامل لازم است.';
  end if;
  return new;
end;
$$;

drop trigger if exists trg_enforce_online_quiz_attempt_access on public.online_quiz_attempts;
create trigger trg_enforce_online_quiz_attempt_access
before insert on public.online_quiz_attempts
for each row execute function public.enforce_online_quiz_attempt_access();

-- Class membership remains role-controlled, but no longer depends on the teacher's plan capacity.
create or replace function public.enforce_class_management_access()
returns trigger
language plpgsql
security definer
set search_path = public
as $function$
begin
  if new.teacher_id = auth.uid()
     and not public.has_subscription_access('class_management') then
    raise exception 'برای ایجاد کلاس، اشتراک حرفه‌ای یا کامل لازم است.';
  end if;
  return new;
end;
$function$;

drop trigger if exists trg_enforce_class_management_access on public.classes;
create trigger trg_enforce_class_management_access
before insert on public.classes
for each row execute function public.enforce_class_management_access();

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
begin
  if auth.uid() is null
     or public.current_role() <> 'student'
     or not public.is_approved() then
    raise exception 'برای عضویت باید با حساب فعال دانش‌آموز وارد شوید.';
  end if;

  if not public.has_subscription_access('class_management') then
    raise exception 'برای عضویت در کلاس و استفاده از امکانات آموزشی، اشتراک حرفه‌ای یا کامل لازم است.';
  end if;

  select c.id, c.teacher_id
    into v_class_id, v_teacher_id
  from public.classes c
  where c.invite_code = upper(btrim(coalesce(p_code, '')))
  for update;

  if v_class_id is null then
    raise exception 'کد کلاس معتبر نیست.';
  end if;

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

  insert into public.class_members(class_id, student_id)
  values (v_class_id, auth.uid())
  on conflict (class_id, student_id) do nothing;

  return v_class_id;
end;
$$;

revoke all on function public.get_my_subscription_status() from public;
revoke all on function public.subscription_feature_key(text) from public;
revoke all on function public.has_subscription_access(text) from public;
revoke all on function public.consume_subscription_entitlement(text) from public;
revoke all on function public.enforce_online_quiz_publish_access() from public;
revoke all on function public.enforce_online_quiz_attempt_access() from public;
revoke all on function public.enforce_class_management_access() from public;
revoke all on function public.join_class_by_code(text) from public;

grant execute on function public.get_my_subscription_status() to authenticated;
grant execute on function public.has_subscription_access(text) to authenticated;
grant execute on function public.consume_subscription_entitlement(text) to authenticated;
grant execute on function public.join_class_by_code(text) to authenticated;

comment on column public.subscription_plans.features is
'Role-neutral feature entitlements shared by teacher and student accounts. Role-specific actions are enforced separately.';
comment on function public.consume_subscription_entitlement(text) is
'Compatibility RPC. Checks role-neutral plan feature access without consuming a usage counter.';
