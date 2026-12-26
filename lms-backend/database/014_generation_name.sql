ALTER TABLE gjenerata ADD COLUMN name VARCHAR(150) NULL AFTER location_id;
UPDATE gjenerata SET name = CONCAT('Generation ', number) WHERE name IS NULL OR name = '';
ALTER TABLE gjenerata MODIFY COLUMN name VARCHAR(150) NOT NULL;
