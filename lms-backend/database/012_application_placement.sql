ALTER TABLE applications
  ADD COLUMN pack_id BIGINT UNSIGNED NULL AFTER gjenerata_id,
  ADD COLUMN group_id BIGINT UNSIGNED NULL AFTER pack_id,
  ADD KEY idx_applications_pack (pack_id),
  ADD KEY idx_applications_group (group_id),
  ADD CONSTRAINT fk_applications_selected_pack FOREIGN KEY (pack_id) REFERENCES packs(id) ON DELETE RESTRICT,
  ADD CONSTRAINT fk_applications_selected_group FOREIGN KEY (group_id) REFERENCES `groups`(id) ON DELETE RESTRICT;
