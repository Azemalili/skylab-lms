ALTER TABLE program_group_templates
  ADD COLUMN active_from_month CHAR(7) NULL AFTER is_active,
  ADD COLUMN active_to_month CHAR(7) NULL AFTER active_from_month;
