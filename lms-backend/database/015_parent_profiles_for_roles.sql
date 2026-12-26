UPDATE parents p
JOIN user_roles ur ON ur.user_id=p.user_id AND ur.location_id=p.location_id
JOIN roles r ON r.id=ur.role_id AND r.name='parent'
SET p.deleted_at=NULL;

INSERT INTO parents (location_id, user_id, first_name, last_name, phone, email)
SELECT ur.location_id, u.id,
       COALESCE(NULLIF(SUBSTRING_INDEX(TRIM(u.name), ' ', 1), ''), SUBSTRING_INDEX(u.email, '@', 1)),
       CASE WHEN TRIM(COALESCE(u.name, '')) LIKE '% %'
            THEN TRIM(SUBSTRING(TRIM(u.name), LOCATE(' ', TRIM(u.name)) + 1)) ELSE '' END,
       '', u.email
FROM user_roles ur
JOIN roles r ON r.id=ur.role_id AND r.name='parent'
JOIN users u ON u.id=ur.user_id AND u.deleted_at IS NULL
LEFT JOIN parents p ON p.user_id=u.id AND p.location_id=ur.location_id AND p.deleted_at IS NULL
WHERE p.id IS NULL;
