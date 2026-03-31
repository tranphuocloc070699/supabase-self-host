create type app_role as enum ('admin','user');

CREATE TABLE user_roles (
                            id bigserial PRIMARY KEY,
                            user_id uuid REFERENCES auth.users(id) ON DELETE CASCADE UNIQUE NOT NULL,
                            role app_role DEFAULT 'user' NOT NULL,
                            created_at timestamptz DEFAULT now()
);

CREATE INDEX idx_user_roles_user_id ON user_roles(user_id);


CREATE OR REPLACE FUNCTION public.custom_access_token_hook(event jsonb)
RETURNS jsonb
SET search_path = public
LANGUAGE plpgsql
STABLE
AS $$
DECLARE
    claims jsonb;
    user_role app_role;
BEGIN
SELECT role INTO user_role FROM public.user_roles WHERE user_id = (event->>'user_id')::uuid;

claims := event->'claims';

IF user_role IS NOT NULL THEN
    claims := jsonb_set(claims, '{user_role}', to_jsonb(user_role));
ELSE
    claims := jsonb_set(claims, '{user_role}', 'null');
END IF;

  event := jsonb_set(event, '{claims}', claims);

RETURN event;
END;
$$;

GRANT USAGE ON SCHEMA public TO supabase_auth_admin;
GRANT EXECUTE ON FUNCTION public.custom_access_token_hook TO supabase_auth_admin;
REVOKE EXECUTE ON FUNCTION public.custom_access_token_hook FROM authenticated, anon, public;
GRANT ALL ON TABLE public.user_roles TO supabase_auth_admin;


-- ============================================================================
-- 5. Trigger to auto-assign 'user' role on signup
-- ============================================================================

CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER
AS $$
BEGIN
INSERT INTO public.user_roles (user_id, role)
VALUES (NEW.id, 'user');
RETURN NEW;
END;
$$;

CREATE TRIGGER on_auth_user_created
    AFTER INSERT ON auth.users
    FOR EACH ROW
    EXECUTE FUNCTION public.handle_new_user();
