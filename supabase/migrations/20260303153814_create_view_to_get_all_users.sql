ALTER TABLE user_roles
ADD COLUMN can_edit boolean DEFAULT true,
ADD COLUMN can_delete boolean DEFAULT true;

CREATE VIEW users_with_roles AS
SELECT
    u.id,
    u.email,
    u.created_at,
    COALESCE(r.role, 'user') AS ROLE,
    COALESCE(r.can_edit, false) AS can_edit,
    COALESCE(r.can_delete,false) AS can_delete
FROM auth.users u
LEFT JOIN user_roles r ON r.user_id = u.id;

