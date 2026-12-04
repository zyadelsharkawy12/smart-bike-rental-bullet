-- =====================================================================
-- Smart Bike Rental App - Rollback of 04_m3_migration.sql
-- Use ONLY to undo the Milestone 3 migration (e.g. while testing).
-- Removes the Milestone 3 additions and returns to the Milestone 2 schema.
-- WARNING: data stored in the new columns / qr_codes table will be lost.
-- =====================================================================

BEGIN;

-- 4. Indexes added by the migration
DROP INDEX IF EXISTS idx_rentals_bike_id;
DROP INDEX IF EXISTS idx_payments_rental_id;
DROP INDEX IF EXISTS idx_reservations_user_id;
DROP INDEX IF EXISTS idx_verification_codes_user_id;
DROP INDEX IF EXISTS idx_damage_reports_bike_id;
DROP INDEX IF EXISTS idx_maintenance_records_bike_id;
DROP INDEX IF EXISTS idx_user_rewards_user_id;
DROP INDEX IF EXISTS idx_loyalty_points_transactions_user;
DROP INDEX IF EXISTS idx_emergency_requests_user_id;

-- 3. Rentals trip statistics
ALTER TABLE rentals ALTER COLUMN start_time DROP DEFAULT;
ALTER TABLE rentals DROP CONSTRAINT IF EXISTS chk_rentals_calories_burned;
ALTER TABLE rentals DROP CONSTRAINT IF EXISTS chk_rentals_co2_saved_g;
ALTER TABLE rentals DROP CONSTRAINT IF EXISTS chk_rentals_distance_km;
ALTER TABLE rentals DROP COLUMN IF EXISTS calories_burned;
ALTER TABLE rentals DROP COLUMN IF EXISTS co2_saved_g;
ALTER TABLE rentals DROP COLUMN IF EXISTS distance_km;

-- 2. QR codes table (bikes.qr_code from Milestone 2 is untouched)
DROP TABLE IF EXISTS qr_codes;

-- 1. Bikes lock state + location
DROP INDEX IF EXISTS idx_bikes_bike_status;
ALTER TABLE bikes DROP CONSTRAINT IF EXISTS chk_bikes_location_time;
ALTER TABLE bikes DROP CONSTRAINT IF EXISTS chk_bikes_lat_lng_pair;
ALTER TABLE bikes DROP CONSTRAINT IF EXISTS chk_bikes_lng;
ALTER TABLE bikes DROP CONSTRAINT IF EXISTS chk_bikes_lat;
ALTER TABLE bikes DROP CONSTRAINT IF EXISTS chk_bikes_lock_state;
ALTER TABLE bikes DROP COLUMN IF EXISTS location_updated_at;
ALTER TABLE bikes DROP COLUMN IF EXISTS lng;
ALTER TABLE bikes DROP COLUMN IF EXISTS lat;
ALTER TABLE bikes DROP COLUMN IF EXISTS lock_state;

COMMIT;
