insert into public.course_sheets(id) values ('unity-multiplayer-creation') on conflict (id) do nothing;
insert into public.tip_revisions(sheet_id) values ('unity-multiplayer-creation') on conflict (sheet_id) do nothing;
