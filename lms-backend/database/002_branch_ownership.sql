USE `lms`;

-- Every operational and academic entity belongs to one branch.
ALTER TABLE `packs`
  ADD COLUMN `location_id` BIGINT UNSIGNED NULL AFTER `id`,
  ADD KEY `idx_packs_location` (`location_id`),
  ADD CONSTRAINT `fk_packs_location`
    FOREIGN KEY (`location_id`) REFERENCES `locations` (`id`) ON DELETE RESTRICT;

ALTER TABLE `gjenerata`
  ADD COLUMN `location_id` BIGINT UNSIGNED NULL AFTER `id`,
  ADD KEY `idx_gjenerata_location` (`location_id`),
  ADD CONSTRAINT `fk_gjenerata_location`
    FOREIGN KEY (`location_id`) REFERENCES `locations` (`id`) ON DELETE RESTRICT;

ALTER TABLE `students`
  ADD COLUMN `location_id` BIGINT UNSIGNED NULL AFTER `id`,
  DROP INDEX `uq_students_user`,
  ADD UNIQUE KEY `uq_students_user_location` (`user_id`, `location_id`),
  ADD KEY `idx_students_location` (`location_id`),
  ADD CONSTRAINT `fk_students_location`
    FOREIGN KEY (`location_id`) REFERENCES `locations` (`id`) ON DELETE RESTRICT;

ALTER TABLE `parents`
  ADD COLUMN `location_id` BIGINT UNSIGNED NULL AFTER `id`,
  DROP INDEX `uq_parents_user`,
  ADD UNIQUE KEY `uq_parents_user_location` (`user_id`, `location_id`),
  ADD KEY `idx_parents_location` (`location_id`),
  ADD CONSTRAINT `fk_parents_location`
    FOREIGN KEY (`location_id`) REFERENCES `locations` (`id`) ON DELETE RESTRICT;

ALTER TABLE `subjects`
  ADD COLUMN `location_id` BIGINT UNSIGNED NULL AFTER `id`,
  DROP INDEX `uq_subjects_name`,
  ADD UNIQUE KEY `uq_subjects_location_name` (`location_id`, `name`),
  ADD KEY `idx_subjects_location` (`location_id`),
  ADD CONSTRAINT `fk_subjects_location`
    FOREIGN KEY (`location_id`) REFERENCES `locations` (`id`) ON DELETE RESTRICT;

DELETE FROM `soft_skill_categories`
WHERE `id` = 1
  AND `name` = 'General'
  AND NOT EXISTS (
    SELECT 1 FROM `soft_skills` WHERE `category_id` = 1
  );

ALTER TABLE `soft_skill_categories`
  ADD COLUMN `location_id` BIGINT UNSIGNED NULL AFTER `id`,
  DROP INDEX `uq_soft_skill_categories_name`,
  ADD UNIQUE KEY `uq_soft_skill_categories_location_name` (`location_id`, `name`),
  ADD KEY `idx_soft_skill_categories_location` (`location_id`),
  ADD CONSTRAINT `fk_soft_skill_categories_location`
    FOREIGN KEY (`location_id`) REFERENCES `locations` (`id`) ON DELETE RESTRICT;

ALTER TABLE `soft_skills`
  ADD COLUMN `location_id` BIGINT UNSIGNED NULL AFTER `id`,
  MODIFY `category_id` BIGINT UNSIGNED NULL,
  ADD KEY `idx_soft_skills_category` (`category_id`),
  DROP INDEX `uq_soft_skills_category_name`,
  ADD UNIQUE KEY `uq_soft_skills_location_name` (`location_id`, `name`),
  ADD KEY `idx_soft_skills_location` (`location_id`),
  ADD CONSTRAINT `fk_soft_skills_location`
    FOREIGN KEY (`location_id`) REFERENCES `locations` (`id`) ON DELETE RESTRICT;

ALTER TABLE `core_values`
  ADD COLUMN `location_id` BIGINT UNSIGNED NULL AFTER `id`,
  ADD KEY `idx_core_values_subject` (`subject_id`),
  DROP INDEX `uq_core_values_scope`,
  ADD UNIQUE KEY `uq_core_values_branch_scope`
    (`location_id`, `subject_id`, `pack_id`, `level`, `name`),
  ADD KEY `idx_core_values_location` (`location_id`),
  ADD CONSTRAINT `fk_core_values_location`
    FOREIGN KEY (`location_id`) REFERENCES `locations` (`id`) ON DELETE RESTRICT;

ALTER TABLE `curriculum`
  ADD COLUMN `location_id` BIGINT UNSIGNED NULL AFTER `id`,
  ADD KEY `idx_curriculum_location` (`location_id`),
  ADD CONSTRAINT `fk_curriculum_location`
    FOREIGN KEY (`location_id`) REFERENCES `locations` (`id`) ON DELETE RESTRICT;

INSERT INTO `soft_skill_categories` (`location_id`, `name`, `description`, `is_active`)
SELECT l.id, 'General', 'Default category for this branch.', 1
FROM `locations` l
WHERE NOT EXISTS (
  SELECT 1
  FROM `soft_skill_categories` c
  WHERE c.location_id = l.id AND c.name = 'General'
);

-- Once existing production data has been assigned to branches, run:
-- ALTER TABLE packs MODIFY location_id BIGINT UNSIGNED NOT NULL;
-- ALTER TABLE gjenerata MODIFY location_id BIGINT UNSIGNED NOT NULL;
-- ALTER TABLE students MODIFY location_id BIGINT UNSIGNED NOT NULL;
-- ALTER TABLE parents MODIFY location_id BIGINT UNSIGNED NOT NULL;
-- ALTER TABLE subjects MODIFY location_id BIGINT UNSIGNED NOT NULL;
-- ALTER TABLE soft_skill_categories MODIFY location_id BIGINT UNSIGNED NOT NULL;
-- ALTER TABLE soft_skills MODIFY location_id BIGINT UNSIGNED NOT NULL;
-- ALTER TABLE core_values MODIFY location_id BIGINT UNSIGNED NOT NULL;
-- ALTER TABLE curriculum MODIFY location_id BIGINT UNSIGNED NOT NULL;
