-- Migration 009: enforce monthly online-quiz publication quota for the owning teacher.
-- The quota counts published quizzes only; student attempts do not consume teacher quota.
create or replace function public.consume_online_quiz_publish_quota()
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
    if not public.consume_subscription_entitlement('online_quizzes_monthly') then
      raise exception 'سهمیه انتشار آزمون آنلاین در طرح فعلی تمام شده است. برای انتشار آزمون بیشتر، اشتراک خود را ارتقا بده.';
    end if;
  end if;
  return new;
end;
$$;

drop trigger if exists trg_consume_online_quiz_publish_quota on public.online_quizzes;
create trigger trg_consume_online_quiz_publish_quota
before insert or update of is_published on public.online_quizzes
for each row execute function public.consume_online_quiz_publish_quota();

-- Remove the earlier attempt-level quota if this migration was partially applied.
drop trigger if exists trg_consume_online_quiz_attempt_quota on public.online_quiz_attempts;
drop function if exists public.consume_online_quiz_attempt_quota();

revoke all on function public.consume_online_quiz_publish_quota() from public;
