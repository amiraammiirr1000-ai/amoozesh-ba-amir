-- Cover the user_id foreign key on durable classroom whiteboard history.
create index if not exists classroom_board_strokes_user_id_idx
  on public.classroom_board_strokes (user_id);
