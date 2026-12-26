ALTER TABLE program_group_templates
  ADD COLUMN location_id BIGINT UNSIGNED NULL AFTER id;

UPDATE program_group_templates pgt
JOIN packs p ON p.id = pgt.pack_id
SET pgt.location_id = p.location_id
WHERE pgt.location_id IS NULL;

ALTER TABLE program_group_templates
  ADD KEY idx_group_template_pack (pack_id);

ALTER TABLE program_group_templates
  MODIFY location_id BIGINT UNSIGNED NOT NULL,
  MODIFY pack_id BIGINT UNSIGNED NULL,
  DROP INDEX uq_program_group_name,
  ADD UNIQUE KEY uq_group_template_location_name (location_id, name),
  ADD KEY idx_group_template_location (location_id),
  ADD CONSTRAINT fk_group_template_location
    FOREIGN KEY (location_id) REFERENCES locations(id) ON DELETE RESTRICT;
