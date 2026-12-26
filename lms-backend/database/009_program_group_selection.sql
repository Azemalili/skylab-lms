ALTER TABLE program_group_templates
  DROP FOREIGN KEY fk_program_groups_pack,
  ADD CONSTRAINT fk_program_groups_pack
    FOREIGN KEY (pack_id) REFERENCES packs(id) ON DELETE SET NULL;
