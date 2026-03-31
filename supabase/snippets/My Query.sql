SELECT
    u.id,
    u.email,
    u.created_at,
    COALESCE(r.role, 'user') AS ROLE
FROM auth.users u
LEFT JOIN user_roles r ON r.user_id = u.id

select auth.jwt() as jwt;
