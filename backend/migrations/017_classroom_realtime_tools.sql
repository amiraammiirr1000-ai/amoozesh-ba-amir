-- Secure, class-scoped realtime collaboration and private teaching materials.
insert into storage.buckets (id,name,public,file_size_limit,allowed_mime_types)
values ('classroom-materials','classroom-materials',false,52428800,array['application/pdf','image/jpeg','image/png','image/webp','image/gif','video/mp4','video/webm','audio/mpeg','audio/mp4','audio/ogg','audio/wav','application/vnd.openxmlformats-officedocument.presentationml.presentation','application/vnd.ms-powerpoint']::text[])
on conflict (id) do update set public=false,file_size_limit=excluded.file_size_limit,allowed_mime_types=excluded.allowed_mime_types;

drop policy if exists "Class participants can receive classroom broadcasts" on realtime.messages;
create policy "Class participants can receive classroom broadcasts" on realtime.messages for select to authenticated using (
realtime.topic() ~ '^class:[0-9a-fA-F]{8}-[0-9a-fA-F]{4}-[0-9a-fA-F]{4}-[0-9a-fA-F]{4}-[0-9a-fA-F]{12}:tools$'
and exists(select 1 from public.classes c where c.id=split_part(realtime.topic(),':',2)::uuid and (c.teacher_id=(select auth.uid()) or exists(select 1 from public.class_members m where m.class_id=c.id and m.student_id=(select auth.uid())) or (select public.current_role())='admin')));

drop policy if exists "Class participants can send classroom broadcasts" on realtime.messages;
create policy "Class participants can send classroom broadcasts" on realtime.messages for insert to authenticated with check (
realtime.topic() ~ '^class:[0-9a-fA-F]{8}-[0-9a-fA-F]{4}-[0-9a-fA-F]{4}-[0-9a-fA-F]{4}-[0-9a-fA-F]{12}:tools$'
and exists(select 1 from public.classes c where c.id=split_part(realtime.topic(),':',2)::uuid and (c.teacher_id=(select auth.uid()) or exists(select 1 from public.class_members m where m.class_id=c.id and m.student_id=(select auth.uid())) or (select public.current_role())='admin')));

drop policy if exists "Class participants can read private teaching materials" on storage.objects;
create policy "Class participants can read private teaching materials" on storage.objects for select to authenticated using (
bucket_id='classroom-materials' and split_part(name,'/',1) ~ '^[0-9a-fA-F]{8}-[0-9a-fA-F]{4}-[0-9a-fA-F]{4}-[0-9a-fA-F]{4}-[0-9a-fA-F]{12}$'
and exists(select 1 from public.classes c where c.id=split_part(name,'/',1)::uuid and (c.teacher_id=(select auth.uid()) or exists(select 1 from public.class_members m where m.class_id=c.id and m.student_id=(select auth.uid())) or (select public.current_role())='admin')));

drop policy if exists "Class teachers can upload teaching materials" on storage.objects;
create policy "Class teachers can upload teaching materials" on storage.objects for insert to authenticated with check (
bucket_id='classroom-materials' and split_part(name,'/',1) ~ '^[0-9a-fA-F]{8}-[0-9a-fA-F]{4}-[0-9a-fA-F]{4}-[0-9a-fA-F]{4}-[0-9a-fA-F]{12}$'
and exists(select 1 from public.classes c where c.id=split_part(name,'/',1)::uuid and (c.teacher_id=(select auth.uid()) or (select public.current_role())='admin')));

drop policy if exists "Class teachers can delete teaching materials" on storage.objects;
create policy "Class teachers can delete teaching materials" on storage.objects for delete to authenticated using (
bucket_id='classroom-materials' and split_part(name,'/',1) ~ '^[0-9a-fA-F]{8}-[0-9a-fA-F]{4}-[0-9a-fA-F]{4}-[0-9a-fA-F]{4}-[0-9a-fA-F]{12}$'
and exists(select 1 from public.classes c where c.id=split_part(name,'/',1)::uuid and (c.teacher_id=(select auth.uid()) or (select public.current_role())='admin')));
