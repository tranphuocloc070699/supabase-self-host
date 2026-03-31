drop policy if exists "Authenticated user can see notes" on public.notes;

create policy "user can see public note"
       on public.notes
       for select
       using (is_public=true);

create policy "user can see their own note"
       on public.notes
       for select
        using (is_public=false and auth.uid() = user_id);

create policy "authenticate user can create note"
       on public.notes
       for insert
       to authenticated
       with check (auth.uid() = user_id);

create policy "user can update your own note"
    on public.notes
    for update
    using (auth.uid() = user_id)
    with check (auth.uid() = user_id);

create policy "user can delete your own note"
    on public.notes
    for delete
    using (auth.uid() = user_id);