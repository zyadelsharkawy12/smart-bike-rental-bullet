-- =====================================================================
-- Smart Bike Rental App - Milestone 3 Sample Data
-- File: schema/05_m3_seed_data.sql
-- Run AFTER 04_m3_migration.sql. Demo data only, for testing the
-- new Milestone 3 columns. Safe to run more than once.
-- =====================================================================

BEGIN;

-- 1. Station coordinates (demo values near GIU / Monorail station)
UPDATE stations
SET latitude = 29.987000, longitude = 31.440000, updated_at = CURRENT_TIMESTAMP
WHERE station_name = 'GIU Station' AND latitude IS NULL;

UPDATE stations
SET latitude = 30.006000, longitude = 31.430000, updated_at = CURRENT_TIMESTAMP
WHERE station_name = 'Monorail Station' AND latitude IS NULL;

-- 2. Bikes parked at a station: location = station location, locked
UPDATE bikes b
SET lat = s.latitude,
    lng = s.longitude,
    location_updated_at = CURRENT_TIMESTAMP,
    lock_state = 'locked',
    updated_at = CURRENT_TIMESTAMP
FROM stations s
WHERE b.station_id = s.station_id
  AND s.latitude IS NOT NULL
  AND b.lat IS NULL;

-- 3. Trip statistics for the demo completed rental (GIU -> Monorail)
--    distance 5.20 km | CO2 saved ~ 120 g/km | calories ~ 40 kcal/km
UPDATE rentals r
SET distance_km     = 5.20,
    co2_saved_g     = 624.00,
    calories_burned = 208
FROM users u
WHERE u.user_id = r.user_id
  AND u.email = 'rider@giu.edu.eg'
  AND r.start_time = TIMESTAMPTZ '2026-11-14 10:00:00+02'
  AND r.distance_km IS NULL;

COMMIT;
