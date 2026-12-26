ALTER TABLE applications
  DROP FOREIGN KEY fk_applications_pack,
  ADD KEY idx_applications_student (student_id),
  DROP INDEX uq_application_child_program,
  CHANGE COLUMN pack_id gjenerata_id BIGINT UNSIGNED NOT NULL,
  ADD UNIQUE KEY uq_application_child_generation (student_id, gjenerata_id),
  ADD KEY idx_applications_generation (gjenerata_id),
  ADD CONSTRAINT fk_applications_generation
    FOREIGN KEY (gjenerata_id) REFERENCES gjenerata (id) ON DELETE RESTRICT;
