-- Migration 012: paid subscriptions use one simple school-year term.
-- The existing RPC signature is preserved for deployed clients; p_days is intentionally
-- ignored so callers cannot choose a shorter or longer paid subscription duration.
create or replace function public.admin_review_subscription_request(
  p_request_id uuid,
  p_approve boolean,
  p_days integer default 365
)
returns void
language plpgsql
security definer
set search_path = public
as $$
declare
  r public.subscription_requests%rowtype;
begin
  if auth.uid() is null or not exists (
    select 1
    from public.profiles
    where id = auth.uid()
      and role = 'admin'
      and approval_status = 'approved'
  ) then
    raise exception 'admin required';
  end if;

  if p_request_id is null or p_approve is null then
    raise exception 'invalid request';
  end if;

  select *
    into r
  from public.subscription_requests
  where id = p_request_id
    and status = 'pending'
  for update;

  if not found then
    raise exception 'request missing';
  end if;

  update public.subscription_requests
  set status = case when p_approve then 'approved' else 'rejected' end,
      reviewed_at = now(),
      reviewed_by = auth.uid()
  where id = p_request_id;

  if p_approve then
    update public.user_subscriptions
    set status = 'expired'
    where user_id = r.user_id
      and status = 'active';

    insert into public.user_subscriptions (
      user_id, plan_code, status, starts_at, ends_at
    )
    values (
      r.user_id, r.plan_code, 'active', now(), now() + interval '365 days'
    );
  end if;
end;
$$;

revoke all on function public.admin_review_subscription_request(uuid, boolean, integer) from public;
grant execute on function public.admin_review_subscription_request(uuid, boolean, integer) to authenticated;

comment on function public.admin_review_subscription_request(uuid, boolean, integer) is
'Admin-only approval of a paid plan request. Every approved paid subscription lasts 365 days from activation; p_days remains only for RPC backward compatibility and is ignored.';
