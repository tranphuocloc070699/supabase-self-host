CREATE OR REPLACE FUNCTION public.custom_access_token_hook(event jsonb)
RETURNS jsonb
SET search_path = public
LANGUAGE plpgsql
STABLE
AS $$
DECLARE
claims jsonb;
    v_user_role app_role;
    v_can_edit boolean;
    v_can_delete boolean;
BEGIN
SELECT role, can_edit, can_delete
INTO v_user_role, v_can_edit, v_can_delete
FROM public.user_roles
WHERE user_id = (event->>'user_id')::uuid;

claims := event->'claims';

    IF v_user_role IS NOT NULL AND v_can_edit IS NOT NULL AND v_can_delete IS NOT NULL THEN
        claims := jsonb_set(claims, '{user_role}', to_jsonb(v_user_role));
        claims := jsonb_set(claims, '{can_edit}', to_jsonb(v_can_edit));
        claims := jsonb_set(claims, '{can_delete}', to_jsonb(v_can_delete));
ELSE
        claims := jsonb_set(claims, '{user_role}', 'null');
        claims := jsonb_set(claims, '{can_edit}', 'false');
        claims := jsonb_set(claims, '{can_delete}', 'false');
END IF;

    event := jsonb_set(event, '{claims}', claims);
RETURN event;
END;
$$;