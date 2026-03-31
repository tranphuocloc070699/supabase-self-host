drop policy "user can update your own note" on public.notes;
drop policy "user can delete your own note" on public.notes;


create policy "user can update your own note"
    on public.notes
    for update
                             using (
                             auth.uid() = user_id
                             AND (auth.jwt()->'claims'->>'can_edit')::boolean = true  -- ✅ reads from JWT!
                             )
        with check (
                             auth.uid() = user_id
                             AND (auth.jwt()->'claims'->>'can_edit')::boolean = true
                             );

create policy "user can delete your own note"
    on public.notes
    for delete
using (
        auth.uid() = user_id
        AND (auth.jwt()->'claims'->>'can_delete')::boolean = true  -- ✅ reads from JWT!
    );


CREATE OR REPLACE FUNCTION public.custom_access_token_hook(event jsonb)
RETURNS jsonb
SET search_path = public
LANGUAGE plpgsql
STABLE
AS $$
DECLARE
claims jsonb;
    user_role app_role;
    can_edit boolean;
    can_delete boolean;
BEGIN
SELECT role, can_edit, can_delete
INTO user_role, can_edit, can_delete
FROM public.user_roles
WHERE user_id = (event->>'user_id')::uuid;

claims := event->'claims';

    IF user_role IS NOT NULL AND can_edit IS NOT NULL AND can_delete IS NOT NULL THEN
        claims := jsonb_set(claims, '{user_role}', to_jsonb(user_role));
        claims := jsonb_set(claims, '{can_edit}', to_jsonb(can_edit));
        claims := jsonb_set(claims, '{can_delete}', to_jsonb(can_delete));
ELSE
        claims := jsonb_set(claims, '{user_role}', 'null');
        claims := jsonb_set(claims, '{can_edit}', 'false');
        claims := jsonb_set(claims, '{can_delete}', 'false');
END IF;

    event := jsonb_set(event, '{claims}', claims);
RETURN event;
END;
$$;