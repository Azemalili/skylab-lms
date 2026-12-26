USE `lms`;

-- Run after every existing row has been assigned to a branch.
ALTER TABLE `packs` DROP FOREIGN KEY `fk_packs_location`;
ALTER TABLE `packs` MODIFY `location_id` BIGINT UNSIGNED NOT NULL;
ALTER TABLE `packs` ADD CONSTRAINT `fk_packs_location` FOREIGN KEY (`location_id`) REFERENCES `locations` (`id`) ON DELETE RESTRICT;

ALTER TABLE `gjenerata` DROP FOREIGN KEY `fk_gjenerata_location`;
ALTER TABLE `gjenerata` MODIFY `location_id` BIGINT UNSIGNED NOT NULL;
ALTER TABLE `gjenerata` ADD CONSTRAINT `fk_gjenerata_location` FOREIGN KEY (`location_id`) REFERENCES `locations` (`id`) ON DELETE RESTRICT;

ALTER TABLE `students` DROP FOREIGN KEY `fk_students_location`;
ALTER TABLE `students` MODIFY `location_id` BIGINT UNSIGNED NOT NULL;
ALTER TABLE `students` ADD CONSTRAINT `fk_students_location` FOREIGN KEY (`location_id`) REFERENCES `locations` (`id`) ON DELETE RESTRICT;

ALTER TABLE `parents` DROP FOREIGN KEY `fk_parents_location`;
ALTER TABLE `parents` MODIFY `location_id` BIGINT UNSIGNED NOT NULL;
ALTER TABLE `parents` ADD CONSTRAINT `fk_parents_location` FOREIGN KEY (`location_id`) REFERENCES `locations` (`id`) ON DELETE RESTRICT;

ALTER TABLE `subjects` DROP FOREIGN KEY `fk_subjects_location`;
ALTER TABLE `subjects` MODIFY `location_id` BIGINT UNSIGNED NOT NULL;
ALTER TABLE `subjects` ADD CONSTRAINT `fk_subjects_location` FOREIGN KEY (`location_id`) REFERENCES `locations` (`id`) ON DELETE RESTRICT;

ALTER TABLE `soft_skill_categories` DROP FOREIGN KEY `fk_soft_skill_categories_location`;
ALTER TABLE `soft_skill_categories` MODIFY `location_id` BIGINT UNSIGNED NOT NULL;
ALTER TABLE `soft_skill_categories` ADD CONSTRAINT `fk_soft_skill_categories_location` FOREIGN KEY (`location_id`) REFERENCES `locations` (`id`) ON DELETE RESTRICT;

ALTER TABLE `soft_skills` DROP FOREIGN KEY `fk_soft_skills_location`;
ALTER TABLE `soft_skills` MODIFY `location_id` BIGINT UNSIGNED NOT NULL;
ALTER TABLE `soft_skills` ADD CONSTRAINT `fk_soft_skills_location` FOREIGN KEY (`location_id`) REFERENCES `locations` (`id`) ON DELETE RESTRICT;

ALTER TABLE `core_values` DROP FOREIGN KEY `fk_core_values_location`;
ALTER TABLE `core_values` MODIFY `location_id` BIGINT UNSIGNED NOT NULL;
ALTER TABLE `core_values` ADD CONSTRAINT `fk_core_values_location` FOREIGN KEY (`location_id`) REFERENCES `locations` (`id`) ON DELETE RESTRICT;

ALTER TABLE `curriculum` DROP FOREIGN KEY `fk_curriculum_location`;
ALTER TABLE `curriculum` MODIFY `location_id` BIGINT UNSIGNED NOT NULL;
ALTER TABLE `curriculum` ADD CONSTRAINT `fk_curriculum_location` FOREIGN KEY (`location_id`) REFERENCES `locations` (`id`) ON DELETE RESTRICT;
