ALTER TABLE packs
  ADD COLUMN archived_at DATETIME NULL AFTER is_active,
  ADD KEY idx_packs_archived_at (archived_at);

ALTER TABLE program_group_templates
  ADD COLUMN archived_at DATETIME NULL AFTER is_active,
  ADD KEY idx_group_templates_archived_at (archived_at);
