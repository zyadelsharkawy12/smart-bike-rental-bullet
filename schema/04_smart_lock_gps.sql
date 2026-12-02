sql
-- schema/04_smart_lock_gps.sql  (Member 8, US-008)
-- Adds the smart lock and GPS columns to the bikes table. Safe to run more than once.
-- The QR code already exists in bikes.qr_code (Adel's bikes module), so no new table is needed.

ALTER TABLE bikes ADD COLUMN IF NOT EXISTS lock_state VARCHAR(10) NOT NULL DEFAULT 'locked'
  CHECK (lock_state IN ('locked', 'unlocked'));
ALTER TABLE bikes ADD COLUMN IF NOT EXISTS lat NUMERIC(9,6);
ALTER TABLE bikes ADD COLUMN IF NOT EXISTS lng NUMERIC(9,6);
ALTER TABLE bikes ADD COLUMN IF NOT EXISTS location_updated_at TIMESTAMPTZ;
