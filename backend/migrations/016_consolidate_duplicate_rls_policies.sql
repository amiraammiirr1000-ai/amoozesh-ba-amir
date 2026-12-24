-- Consolidate duplicate permissive policies without widening access.
drop policy if exists "admins read online quizzes" on public.online_quizzes;
drop policy if exists "teachers manage own online quizzes" on public.online_quizzes;

create policy "admins and teachers read online quizzes"
on public.online_quizzes for select to authenticated
using (
  (select public.current_role()) = 'admin'
  or (
    teacher_id = (select auth.uid())
    and (select public.current_role()) = 'teacher'
    and public.is_approved()
    and public.is_class_teacher(class_id)
  )
);

create policy "teachers create own online quizzes"
on public.online_quizzes for insert to authenticated
with check (
  teacher_id = (select auth.uid())
  and (select public.current_role()) = 'teacher'
  and public.is_approved()
  and public.is_class_teacher(class_id)
);

create policy "teachers update own online quizzes"
on public.online_quizzes for update to authenticated
using (
  teacher_id = (select auth.uid())
  and (select public.current_role()) = 'teacher'
  and public.is_approved()
  and public.is_class_teacher(class_id)
)
with check (
  teacher_id = (select auth.uid())
  and (select public.current_role()) = 'teacher'
  and public.is_approved()
  and public.is_class_teacher(class_id)
);

create policy "teachers delete own online quizzes"
on public.online_quizzes for delete to authenticated
using (
  teacher_id = (select auth.uid())
  and (select public.current_role()) = 'teacher'
  and public.is_approved()
  and public.is_class_teacher(class_id)
);

drop policy if exists "admins create content" on public.public_content;
drop policy if exists "approved teachers manage content" on public.public_content;

create policy "admins and approved teachers create content"
on public.public_content for insert to authenticated
with check (
  (select public.current_role()) = 'admin'
  or (
    created_by = (select auth.uid())
    and (select public.current_role()) = 'teacher'
    and public.is_approved()
  )
);
