

CREATE POLICY "admin_can_read_all_note"
       on public.notes
       for select
       using (
       exists(
       select 1 from user_roles where user_id = auth.uid() and role = 'admin'
       )
       )

