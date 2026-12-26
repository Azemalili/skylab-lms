ALTER TABLE program_group_templates
  ADD COLUMN schedule_json JSON NULL AFTER schedule,
  ADD COLUMN is_active TINYINT(1) NOT NULL DEFAULT 1 AFTER schedule_json;
