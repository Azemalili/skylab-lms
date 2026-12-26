ALTER TABLE applications
  DROP INDEX uq_application_child_generation,
  ADD UNIQUE KEY uq_application_child_group (student_id, group_id);
