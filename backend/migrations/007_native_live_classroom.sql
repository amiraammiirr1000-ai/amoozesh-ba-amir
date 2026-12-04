-- Danarestan native live classroom fields (Cloudflare RealtimeKit)
alter table public.classes
  add column if not exists realtimekit_meeting_id text,
  add column if not exists live_status text not null default 'ready',
  add column if not exists live_enabled boolean not null default true,
  add column if not exists live_started_at timestamptz,
  add column if not exists live_ended_at timestamptz;

alter table public.classes
  drop constraint if exists classes_live_status_check;

alter table public.classes
  add constraint classes_live_status_check
  check (live_status in ('ready','live','ended'));

create unique index if not exists classes_realtimekit_meeting_uidx
  on public.classes(realtimekit_meeting_id)
  where realtimekit_meeting_id is not null;

create index if not exists classes_live_status_idx
  on public.classes(live_status, starts_at);

comment on column public.classes.realtimekit_meeting_id is
  'Private Cloudflare RealtimeKit meeting identifier; never expose API credentials or participant tokens in this table.';
comment on column public.classes.live_status is
  'Application state for native classroom: ready, live, or ended.';

-- The system administrator may also own and host a class using the admin account.
-- Student enrollment remains restricted to approved student accounts through join_class_by_code().
drop policy if exists "approved teachers create classes" on public.classes;
drop policy if exists "approved teachers and admins create classes" on public.classes;
create policy "approved teachers and admins create classes" on public.classes for insert to authenticated
with check (teacher_id=auth.uid() and public.is_approved() and public.current_role() in ('teacher','admin'));

drop policy if exists "teachers update own classes" on public.classes;
drop policy if exists "teachers and admins update own classes" on public.classes;
create policy "teachers and admins update own classes" on public.classes for update to authenticated
using (teacher_id=auth.uid() and public.is_approved() and public.current_role() in ('teacher','admin'))
with check (teacher_id=auth.uid());

drop policy if exists "teachers delete own classes" on public.classes;
drop policy if exists "teachers and admins delete own classes" on public.classes;
create policy "teachers and admins delete own classes" on public.classes for delete to authenticated
using (teacher_id=auth.uid() and public.is_approved() and public.current_role() in ('teacher','admin'));
