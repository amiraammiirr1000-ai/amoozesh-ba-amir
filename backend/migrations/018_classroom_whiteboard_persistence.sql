-- Durable, class-scoped whiteboard history.
-- Applied to production Supabase project pqammhagpfwflvahndcb.
create table if not exists public.classroom_board_strokes (
  id uuid primary key default gen_random_uuid(),
  class_id uuid not null references public.classes(id) on delete cascade,
  user_id uuid not null default auth.uid() references auth.users(id) on delete cascade,
  stroke jsonb not null check (jsonb_typeof(stroke) = 'object'),
  created_at timestamptz not null default now()
);
create index if not exists classroom_board_strokes_class_created_idx
  on public.classroom_board_strokes (class_id, created_at, id);
alter table public.classroom_board_strokes enable row level security;
grant select, insert, delete on public.classroom_board_strokes to authenticated;

drop policy if exists "class participants read whiteboard history" on public.classroom_board_strokes;
create policy "class participants read whiteboard history"
  on public.classroom_board_strokes for select to authenticated
  using (
    exists (
      select 1 from public.classes c
      where c.id = classroom_board_strokes.class_id
        and (
          c.teacher_id = (select auth.uid())
          or exists (
            select 1 from public.class_members m
            where m.class_id = c.id and m.student_id = (select auth.uid())
          )
          or (select "current_role"()) = 'admin'
        )
    )
  );

drop policy if exists "class participants add whiteboard strokes" on public.classroom_board_strokes;
create policy "class participants add whiteboard strokes"
  on public.classroom_board_strokes for insert to authenticated
  with check (
    user_id = (select auth.uid())
    and exists (
      select 1 from public.classes c
      where c.id = classroom_board_strokes.class_id
        and (
          c.teacher_id = (select auth.uid())
          or exists (
            select 1 from public.class_members m
            where m.class_id = c.id and m.student_id = (select auth.uid())
          )
          or (select "current_role"()) = 'admin'
        )
    )
  );

drop policy if exists "class teachers clear whiteboard history" on public.classroom_board_strokes;
create policy "class teachers clear whiteboard history"
  on public.classroom_board_strokes for delete to authenticated
  using (
    exists (
      select 1 from public.classes c
      where c.id = classroom_board_strokes.class_id
        and (c.teacher_id = (select auth.uid()) or (select "current_role"()) = 'admin')
    )
  );
