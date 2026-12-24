-- Cover foreign keys identified by Supabase's performance advisor.
create index if not exists admin_notifications_admin_id_idx on public.admin_notifications(admin_id);
create index if not exists admin_notifications_teacher_profile_id_idx on public.admin_notifications(teacher_profile_id);
create index if not exists assignments_teacher_id_idx on public.assignments(teacher_id);
create index if not exists public_content_created_by_idx on public.public_content(created_by);
create index if not exists subscription_requests_plan_code_idx on public.subscription_requests(plan_code);
create index if not exists subscription_requests_reviewed_by_idx on public.subscription_requests(reviewed_by);
create index if not exists subscription_requests_user_id_idx on public.subscription_requests(user_id);
create index if not exists user_subscriptions_plan_code_idx on public.user_subscriptions(plan_code);
create index if not exists user_subscriptions_user_id_idx on public.user_subscriptions(user_id);

-- Wrap auth/current-role lookups in scalar subqueries so Postgres can evaluate them
-- once per statement rather than repeatedly for every candidate row.
do $$
declare
  p record;
  roles_sql text;
  qual_sql text;
  check_sql text;
  command_sql text;
  policy_kind text;
  create_sql text;
begin
  for p in
    select pol.oid, pol.polname, pol.polrelid, pol.polcmd, pol.polpermissive,
           pol.polroles, pol.polqual, pol.polwithcheck
    from pg_policy pol
    join pg_class c on c.oid=pol.polrelid
    join pg_namespace n on n.oid=c.relnamespace
    where n.nspname='public'
      and (
        coalesce(pg_get_expr(pol.polqual,pol.polrelid),'') like '%auth.uid()%'
        or coalesce(pg_get_expr(pol.polwithcheck,pol.polrelid),'') like '%auth.uid()%'
        or coalesce(pg_get_expr(pol.polqual,pol.polrelid),'') like '%"current_role"()%'
        or coalesce(pg_get_expr(pol.polwithcheck,pol.polrelid),'') like '%"current_role"()%'
      )
  loop
    select string_agg(
      case when r.role_oid=0 then 'public' else quote_ident(u.rolname) end,
      ', ' order by r.ordinality
    )
    into roles_sql
    from unnest(p.polroles) with ordinality as r(role_oid,ordinality)
    left join pg_roles u on u.oid=r.role_oid;

    qual_sql := pg_get_expr(p.polqual,p.polrelid);
    check_sql := pg_get_expr(p.polwithcheck,p.polrelid);
    if qual_sql is not null then
      qual_sql := replace(qual_sql,'auth.uid()','(select auth.uid())');
      qual_sql := replace(qual_sql,'"current_role"()','(select public.current_role())');
    end if;
    if check_sql is not null then
      check_sql := replace(check_sql,'auth.uid()','(select auth.uid())');
      check_sql := replace(check_sql,'"current_role"()','(select public.current_role())');
    end if;

    command_sql := case p.polcmd
      when 'r' then 'SELECT'
      when 'a' then 'INSERT'
      when 'w' then 'UPDATE'
      when 'd' then 'DELETE'
      else 'ALL'
    end;
    policy_kind := case when p.polpermissive then 'PERMISSIVE' else 'RESTRICTIVE' end;

    execute format('drop policy %I on %s',p.polname,p.polrelid::regclass);
    create_sql := format(
      'create policy %I on %s as %s for %s to %s',
      p.polname,p.polrelid::regclass,policy_kind,command_sql,coalesce(roles_sql,'public')
    );
    if qual_sql is not null then
      create_sql := create_sql || format(' using (%s)',qual_sql);
    end if;
    if check_sql is not null then
      create_sql := create_sql || format(' with check (%s)',check_sql);
    end if;
    execute create_sql;
  end loop;
end
$$;
