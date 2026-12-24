-- Restrict exposed SECURITY DEFINER RPCs to authenticated callers only.
-- Trigger functions are invoked by PostgreSQL triggers and must not be callable through PostgREST.
do $$
declare
  fn record;
begin
  for fn in
    select p.oid::regprocedure as signature,
           p.prorettype = 'trigger'::regtype as is_trigger
    from pg_proc p
    join pg_namespace n on n.oid = p.pronamespace
    where n.nspname = 'public'
      and p.prosecdef
  loop
    execute format('revoke execute on function %s from public, anon', fn.signature);
    if fn.is_trigger then
      execute format('revoke execute on function %s from authenticated', fn.signature);
    else
      execute format('grant execute on function %s to authenticated', fn.signature);
    end if;
  end loop;
end
$$;

alter function public.subscription_feature_key(text)
  set search_path = public, pg_temp;
