-- Migration 013: atomic subscription usage accounting.
-- Feature access remains role-neutral; this RPC additionally records one usage unit
-- for quota-backed operations. A limit of -1 records usage without imposing a cap.
create or replace function public.consume_subscription_entitlement(p_feature text)
returns boolean
language plpgsql
volatile
security definer
set search_path = public
as $$
declare
  uid uuid := auth.uid();
  plan_limits jsonb;
  usage_limit integer;
  usage_period text;
  resulting_usage integer;
begin
  if uid is null then
    raise exception 'authentication required';
  end if;

  if p_feature is null or p_feature not in (
    'ai_requests_daily',
    'online_sessions_monthly',
    'online_quizzes_monthly',
    'pdf_downloads_monthly',
    'worksheet_exports_monthly',
    'teacher_classes',
    'class_students'
  ) then
    raise exception 'invalid subscription usage key';
  end if;

  -- Administrators are not charged against consumer subscription usage.
  if public.current_role() = 'admin' then
    return true;
  end if;

  -- The quota key is mapped to its role-neutral feature entitlement first.
  if not public.has_subscription_access(p_feature) then
    return false;
  end if;

  select sp.limits
    into plan_limits
  from public.user_subscriptions us
  join public.subscription_plans sp on sp.code = us.plan_code
  where us.user_id = uid
    and us.status = 'active'
    and us.starts_at <= now()
    and (us.ends_at is null or us.ends_at > now())
  order by us.ends_at desc nulls first
  limit 1;

  if not found then
    select limits into plan_limits
    from public.subscription_plans
    where code = 'free';
  end if;

  usage_limit := coalesce(nullif(plan_limits ->> p_feature, '')::integer, 0);
  if usage_limit < -1 then
    return false;
  end if;

  usage_period := case
    when p_feature like '%_daily'
      then to_char(now() at time zone 'UTC', 'YYYY-MM-DD')
    else to_char(now() at time zone 'UTC', 'YYYY-MM')
  end;

  insert into public.subscription_usage(user_id, feature_key, period_key, used)
  values (uid, p_feature, usage_period, 0)
  on conflict (user_id, feature_key, period_key) do nothing;

  -- A single conditional UPDATE makes quota consumption atomic under concurrency.
  -- Unlimited (-1) plans still get a usage count for future reporting and cost analysis.
  update public.subscription_usage
  set used = used + 1,
      updated_at = now()
  where user_id = uid
    and feature_key = p_feature
    and period_key = usage_period
    and (usage_limit = -1 or used < usage_limit)
  returning used into resulting_usage;

  return found;
end;
$$;

revoke all on function public.consume_subscription_entitlement(text) from public;
grant execute on function public.consume_subscription_entitlement(text) to authenticated;

comment on function public.consume_subscription_entitlement(text) is
'Atomically records one authenticated usage unit per UTC day/month and enforces the active plan limit. A -1 limit is unlimited but still counted.';
