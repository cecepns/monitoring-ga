USE monitoring_ga;

ALTER TABLE housekeeping
  ADD COLUMN foto_setelah VARCHAR(255) DEFAULT NULL;
