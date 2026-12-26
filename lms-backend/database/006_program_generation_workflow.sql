CREATE TABLE subject_tutors (
  subject_id BIGINT UNSIGNED NOT NULL,
  user_id BIGINT UNSIGNED NOT NULL,
  PRIMARY KEY (subject_id, user_id),
  CONSTRAINT fk_subject_tutors_subject FOREIGN KEY (subject_id) REFERENCES subjects(id) ON DELETE CASCADE,
  CONSTRAINT fk_subject_tutors_user FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
) ENGINE=InnoDB;
CREATE TABLE program_group_templates (
  id BIGINT UNSIGNED NOT NULL AUTO_INCREMENT, pack_id BIGINT UNSIGNED NOT NULL,
  name VARCHAR(150) NOT NULL, max_students SMALLINT UNSIGNED NOT NULL DEFAULT 10, schedule VARCHAR(255) NULL,
  PRIMARY KEY (id), UNIQUE KEY uq_program_group_name (pack_id, name),
  CONSTRAINT fk_program_groups_pack FOREIGN KEY (pack_id) REFERENCES packs(id) ON DELETE CASCADE
) ENGINE=InnoDB;
CREATE TABLE program_group_subjects (
  template_group_id BIGINT UNSIGNED NOT NULL, subject_id BIGINT UNSIGNED NOT NULL, tutor_user_id BIGINT UNSIGNED NOT NULL,
  PRIMARY KEY (template_group_id, subject_id),
  CONSTRAINT fk_program_group_subject_group FOREIGN KEY (template_group_id) REFERENCES program_group_templates(id) ON DELETE CASCADE,
  CONSTRAINT fk_program_group_subject_subject FOREIGN KEY (subject_id) REFERENCES subjects(id) ON DELETE RESTRICT,
  CONSTRAINT fk_program_group_subject_tutor FOREIGN KEY (tutor_user_id) REFERENCES users(id) ON DELETE RESTRICT
) ENGINE=InnoDB;
CREATE TABLE generation_programs (
  gjenerata_id BIGINT UNSIGNED NOT NULL, pack_id BIGINT UNSIGNED NOT NULL,
  PRIMARY KEY (gjenerata_id, pack_id),
  CONSTRAINT fk_generation_program_generation FOREIGN KEY (gjenerata_id) REFERENCES gjenerata(id) ON DELETE CASCADE,
  CONSTRAINT fk_generation_program_pack FOREIGN KEY (pack_id) REFERENCES packs(id) ON DELETE RESTRICT
) ENGINE=InnoDB;
ALTER TABLE `groups` ADD COLUMN template_group_id BIGINT UNSIGNED NULL AFTER pack_id,
  ADD KEY idx_groups_template (template_group_id),
  ADD CONSTRAINT fk_groups_template FOREIGN KEY (template_group_id) REFERENCES program_group_templates(id) ON DELETE SET NULL;
