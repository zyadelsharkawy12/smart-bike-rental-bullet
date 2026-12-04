
-- =====================================================================
-- Smart Bike Rental App - Milestone 3 migration check
-- Run after 04_m3_migration.sql (and 05_m3_seed_data.sql).
-- Read-only: it only SELECTs. Every row should show result = PASS.
-- =====================================================================

WITH checks AS (
    SELECT 'bikes.lock_state exists' AS check_name,
           EXISTS (
               SELECT 1
               FROM information_schema.columns
               WHERE table_name = 'bikes'
                 AND column_name = 'lock_state'
           ) AS ok

    UNION ALL

    SELECT 'bikes.lat exists',
           EXISTS (
               SELECT 1
               FROM information_schema.columns
               WHERE table_name = 'bikes'
                 AND column_name = 'lat'
           )

    UNION ALL

    SELECT 'bikes.lng exists',
           EXISTS (
               SELECT 1
               FROM information_schema.columns
               WHERE table_name = 'bikes'
                 AND column_name = 'lng'
           )

    UNION ALL

    SELECT 'bikes.location_updated_at exists',
           EXISTS (
               SELECT 1
               FROM information_schema.columns
               WHERE table_name = 'bikes'
                 AND column_name = 'location_updated_at'
           )

    UNION ALL

    SELECT 'qr_codes table exists',
           EXISTS (
               SELECT 1
               FROM information_schema.tables
               WHERE table_name = 'qr_codes'
           )

    UNION ALL

    SELECT 'rentals.distance_km exists',
           EXISTS (
               SELECT 1
               FROM information_schema.columns
               WHERE table_name = 'rentals'
                 AND column_name = 'distance_km'
           )

    UNION ALL

    SELECT 'rentals.co2_saved_g exists',
           EXISTS (
               SELECT 1
               FROM information_schema.columns
               WHERE table_name = 'rentals'
                 AND column_name = 'co2_saved_g'
           )

    UNION ALL

    SELECT 'rentals.calories_burned exists',
           EXISTS (
               SELECT 1
               FROM information_schema.columns
               WHERE table_name = 'rentals'
                 AND column_name = 'calories_burned'
           )

    UNION ALL

    SELECT 'qr_codes has qr_id, bike_id, payload, qr_data_url, is_active',
           (
               SELECT COUNT(*)
               FROM information_schema.columns
               WHERE table_name = 'qr_codes'
                 AND column_name IN (
                     'qr_id',
                     'bike_id',
                     'payload',
                     'qr_data_url',
                     'is_active'
                 )
           ) = 5

    UNION ALL

    SELECT 'lock_state uses locked / unlocked',
           NOT EXISTS (
               SELECT 1
               FROM bikes
               WHERE lock_state NOT IN ('locked', 'unlocked')
           )

    UNION ALL

    SELECT 'rentals.start_time has a default',
           (
               SELECT column_default IS NOT NULL
               FROM information_schema.columns
               WHERE table_name = 'rentals'
                 AND column_name = 'start_time'
           )

    UNION ALL

    SELECT 'every bike has exactly one active QR code',
           NOT EXISTS (
               SELECT 1
               FROM bikes b
               WHERE (
                   SELECT COUNT(*)
                   FROM qr_codes q
                   WHERE q.bike_id = b.bike_id
                     AND q.is_active
               ) <> 1
           )

    UNION ALL

    SELECT 'active QR code matches bikes.qr_code',
           NOT EXISTS (
               SELECT 1
               FROM bikes b
               JOIN qr_codes q
                 ON q.bike_id = b.bike_id
                AND q.is_active
               WHERE q.payload <> b.qr_code
           )

    UNION ALL

    SELECT 'all 16 original tables still exist',
           (
               SELECT COUNT(*)
               FROM information_schema.tables
               WHERE table_schema = 'public'
                 AND table_name IN (
                     'users',
                     'verification_codes',
                     'stations',
                     'bikes',
                     'pricing_rules',
                     'rentals',
                     'payments',
                     'reservations',
                     'damage_reports',
                     'maintenance_records',
                     'rental_policies',
                     'policy_acceptances',
                     'loyalty_rewards',
                     'user_rewards',
                     'loyalty_points_transactions',
                     'emergency_requests'
                 )
           ) = 16
)

SELECT
    check_name,
    CASE
        WHEN ok THEN 'PASS'
        ELSE 'FAIL'
    END AS result
FROM checks;
