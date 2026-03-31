create policy "Authenticated user can see notes"
on public.notes
for select
to authenticated
using (true)