-- Migration 006: secure online classroom quizzes and server-side scoring.
-- Run after schema.sql, multiuser-v2.sql and assignment security migrations.
create table if not exists public.online_quizzes (
  id uuid primary key default gen_random_uuid(),
  teacher_id uuid not null references auth.users(id) on delete cascade,
  class_id uuid not null references public.classes(id) on delete cascade,
  title text not null check (char_length(title) between 1 and 120),
  grade text not null default '',
  subject text not null default 'ریاضی',
  questions jsonb not null,
  is_published boolean not null default false,
  created_at timestamptz not null default now(),
  constraint online_quizzes_questions_array check (
    case when jsonb_typeof(questions) = 'array'
      then jsonb_array_length(questions) between 2 and 30
      else false
    end
  )
);
create index if not exists online_quizzes_class_published_idx
  on public.online_quizzes(class_id,is_published,created_at desc);
create index if not exists online_quizzes_teacher_idx
  on public.online_quizzes(teacher_id,created_at desc);

create table if not exists public.online_quiz_attempts (
  id uuid primary key default gen_random_uuid(),
  quiz_id uuid not null references public.online_quizzes(id) on delete cascade,
  student_id uuid not null references auth.users(id) on delete cascade,
  answers jsonb not null default '{}'::jsonb check (jsonb_typeof(answers)='object'),
  score integer not null default 0 check (score >= 0),
  total integer not null default 0 check (total between 2 and 30),
  submitted_at timestamptz not null default now()
);
create index if not exists online_quiz_attempts_quiz_idx
  on public.online_quiz_attempts(quiz_id,submitted_at desc);
create index if not exists online_quiz_attempts_student_idx
  on public.online_quiz_attempts(student_id,submitted_at desc);
create unique index if not exists online_quiz_attempts_one_per_student_uidx
  on public.online_quiz_attempts(quiz_id,student_id);

create or replace function public.validate_online_quiz_content()
returns trigger language plpgsql security definer set search_path=public
as $$
declare q jsonb;
begin
  if auth.uid() is null or new.teacher_id <> auth.uid()
     or public.current_role() <> 'teacher' or not public.is_approved()
     or not public.is_class_teacher(new.class_id) then
    raise exception 'فقط آموزگار تأییدشده همان کلاس می‌تواند آزمون بسازد.';
  end if;
  if jsonb_typeof(new.questions) is distinct from 'array' or (case when jsonb_typeof(new.questions)='array' then jsonb_array_length(new.questions) else 0 end) not between 2 and 30 then
    raise exception 'آزمون باید بین ۲ تا ۳۰ سؤال داشته باشد.';
  end if;
  for q in select value from jsonb_array_elements(new.questions) loop
    if coalesce(q->>'prompt','') = ''
       or jsonb_typeof(q->'options') is distinct from 'array'
       or (case when jsonb_typeof(q->'options')='array' then jsonb_array_length(q->'options') else 0 end) not between 2 and 4
       or coalesce(q->>'answer','') not in ('A','B','C','D')
       or not exists (
         select 1 from jsonb_array_elements(q->'options') as options(option)
         where option->>'key' = q->>'answer' and coalesce(option->>'text','') <> ''
       ) then
      raise exception 'ساختار سؤال یا گزینه پاسخ درست معتبر نیست.';
    end if;
  end loop;
  return new;
end;
$$;
drop trigger if exists trg_validate_online_quiz_content on public.online_quizzes;
create trigger trg_validate_online_quiz_content
before insert or update on public.online_quizzes
for each row execute function public.validate_online_quiz_content();

create or replace function public.can_submit_online_quiz(p_quiz_id uuid)
returns boolean language sql stable security definer set search_path=public
as $$
  select auth.uid() is not null and public.current_role()='student' and public.is_approved()
  and exists (
    select 1 from public.online_quizzes q
    join public.class_members cm on cm.class_id=q.class_id
    where q.id=p_quiz_id and q.is_published=true and cm.student_id=auth.uid()
  );
$$;

create or replace function public.list_student_online_quizzes()
returns table(id uuid,title text,grade text,subject text,created_at timestamptz)
language sql stable security definer set search_path=public
as $$
  select q.id,q.title,q.grade,q.subject,q.created_at
  from public.online_quizzes q
  join public.class_members cm on cm.class_id=q.class_id
  where q.is_published=true and cm.student_id=auth.uid()
    and public.current_role()='student' and public.is_approved()
  order by q.created_at desc;
$$;

create or replace function public.get_student_online_quiz(p_quiz_id uuid)
returns jsonb language sql stable security definer set search_path=public
as $$
  select jsonb_build_object(
    'id',q.id,'title',q.title,'grade',q.grade,'subject',q.subject,
    'questions',(
      select jsonb_agg(jsonb_build_object('prompt',item->>'prompt','options',item->'options') order by ord)
      from jsonb_array_elements(q.questions) with ordinality as x(item,ord)
    )
  )
  from public.online_quizzes q
  where q.id=p_quiz_id and q.is_published=true
    and public.current_role()='student' and public.is_approved()
    and exists (select 1 from public.class_members cm where cm.class_id=q.class_id and cm.student_id=auth.uid());
$$;

create or replace function public.list_teacher_online_quiz_attempts(p_quiz_id uuid)
returns table(student_display_name text,score integer,total integer,submitted_at timestamptz)
language sql stable security definer set search_path=public
as $$
  select p.display_name,a.score,a.total,a.submitted_at
  from public.online_quiz_attempts a
  join public.online_quizzes q on q.id=a.quiz_id
  join public.profiles p on p.id=a.student_id
  where q.id=p_quiz_id and q.teacher_id=auth.uid()
    and public.current_role()='teacher' and public.is_approved()
    and public.is_class_teacher(q.class_id)
  order by a.submitted_at desc;
$$;

create or replace function public.score_online_quiz_attempt()
returns trigger language plpgsql security definer set search_path=public
as $$
declare
  qdata jsonb;
  q jsonb;
  i integer;
  correct_count integer := 0;
  question_count integer;
begin
  if auth.uid() is null or new.student_id <> auth.uid()
     or public.current_role() <> 'student' or not public.is_approved() then
    raise exception 'فقط دانش‌آموز واردشده و تأییدشده می‌تواند در آزمون شرکت کند.';
  end if;
  select questions into qdata from public.online_quizzes
   where id=new.quiz_id and is_published=true;
  if qdata is null then raise exception 'این آزمون منتشر نشده یا در دسترس نیست.'; end if;
  if not exists (
    select 1 from public.online_quizzes qz
    join public.class_members cm on cm.class_id=qz.class_id
    where qz.id=new.quiz_id and cm.student_id=auth.uid()
  ) then raise exception 'شما عضو کلاس مربوط به این آزمون نیستید.'; end if;
  question_count := jsonb_array_length(qdata);
  for i in 0..question_count-1 loop
    q := qdata->i;
    if new.answers ->> (i::text) = q->>'answer' then correct_count := correct_count+1; end if;
  end loop;
  new.score := correct_count;
  new.total := question_count;
  new.submitted_at := now();
  return new;
end;
$$;
drop trigger if exists trg_score_online_quiz_attempt on public.online_quiz_attempts;
create trigger trg_score_online_quiz_attempt
before insert on public.online_quiz_attempts
for each row execute function public.score_online_quiz_attempt();

alter table public.online_quizzes enable row level security;
alter table public.online_quiz_attempts enable row level security;
drop policy if exists "teachers manage own online quizzes" on public.online_quizzes;
create policy "teachers manage own online quizzes" on public.online_quizzes
for all to authenticated
using (teacher_id=auth.uid() and public.current_role()='teacher' and public.is_approved() and public.is_class_teacher(class_id))
with check (teacher_id=auth.uid() and public.current_role()='teacher' and public.is_approved() and public.is_class_teacher(class_id));
-- Students never receive the stored answer keys through direct table reads.
-- They receive answer-free question payloads through the security-definer RPCs below.
drop policy if exists "students read published class quizzes" on public.online_quizzes;
drop policy if exists "admins read online quizzes" on public.online_quizzes;
create policy "admins read online quizzes" on public.online_quizzes
for select to authenticated using (public.current_role()='admin');
drop policy if exists "users read own quiz attempts or teacher class attempts" on public.online_quiz_attempts;
create policy "users read own quiz attempts or teacher class attempts" on public.online_quiz_attempts
for select to authenticated using (
  student_id=auth.uid()
  or public.current_role()='admin'
  or exists (select 1 from public.online_quizzes q where q.id=online_quiz_attempts.quiz_id and q.teacher_id=auth.uid())
);
drop policy if exists "students submit own online quiz attempts" on public.online_quiz_attempts;
create policy "students submit own online quiz attempts" on public.online_quiz_attempts
for insert to authenticated with check (
  student_id=auth.uid() and public.current_role()='student' and public.is_approved()
  and public.can_submit_online_quiz(quiz_id)
);
revoke all on function public.validate_online_quiz_content() from public;
revoke all on function public.can_submit_online_quiz(uuid) from public;
revoke all on function public.list_student_online_quizzes() from public;
revoke all on function public.get_student_online_quiz(uuid) from public;
revoke all on function public.list_teacher_online_quiz_attempts(uuid) from public;
grant execute on function public.can_submit_online_quiz(uuid) to authenticated;
grant execute on function public.list_student_online_quizzes() to authenticated;
grant execute on function public.get_student_online_quiz(uuid) to authenticated;
grant execute on function public.list_teacher_online_quiz_attempts(uuid) to authenticated;
revoke all on function public.score_online_quiz_attempt() from public;
grant select,insert,update,delete on public.online_quizzes to authenticated;
grant select,insert on public.online_quiz_attempts to authenticated;
