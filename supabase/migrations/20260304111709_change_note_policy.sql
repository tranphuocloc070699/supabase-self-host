drop policy "user can update your own note" on public.notes;

create policy "user can update your own note"
  on public.notes
  for update
                      using (
                      auth.uid() = user_id
                      AND (auth.jwt() ->> 'can_edit')::boolean = true
                      )
      with check (
                      auth.uid() = user_id
                      AND (auth.jwt() ->> 'can_edit')::boolean = true
                      );

drop policy "user can delete your own note" on public.notes;

create policy "user can delete your own note"
  on public.notes
  for delete
using (
    auth.uid() = user_id
    AND (auth.jwt() ->> 'can_delete')::boolean = true
  );