
-- Smart Bike Rental App
-- Complete Sample Data
-- PostgreSQL

-- =====================================================
-- 1. USERS
-- =====================================================

INSERT INTO users (full_name, email, password_hash, role, account_status)
VALUES
('Demo Rider', 'rider@giu.edu.eg', 'demo_hash_rider', 'rider', 'active'),
('Demo Admin', 'admin@giu.edu.eg', 'demo_hash_admin', 'admin', 'active'),
('Demo Company', 'company@giu.edu.eg', 'demo_hash_company', 'company', 'active')
ON CONFLICT (email) DO NOTHING;


-- =====================================================
-- 2. STATIONS
-- =====================================================

INSERT INTO stations
(station_name, location_description, capacity, station_status)
SELECT 'GIU Station', 'Near GIU Campus', 20, 'active'
WHERE NOT EXISTS (
    SELECT 1 FROM stations WHERE station_name = 'GIU Station'
);

INSERT INTO stations
(station_name, location_description, capacity, station_status)
SELECT 'Monorail Station', 'Near the Monorail station', 20, 'active'
WHERE NOT EXISTS (
    SELECT 1 FROM stations WHERE station_name = 'Monorail Station'
);


-- =====================================================
-- 3. BIKES
-- =====================================================

INSERT INTO bikes (qr_code, model, brand, bike_status, station_id)
SELECT 'BIKE-001', 'City Bike', 'Demo Brand', 'available', station_id
FROM stations
WHERE station_name = 'GIU Station'
ON CONFLICT (qr_code) DO NOTHING;

INSERT INTO bikes (qr_code, model, brand, bike_status, station_id)
SELECT 'BIKE-002', 'City Bike', 'Demo Brand', 'available', station_id
FROM stations
WHERE station_name = 'GIU Station'
ON CONFLICT (qr_code) DO NOTHING;

INSERT INTO bikes (qr_code, model, brand, bike_status, station_id)
SELECT 'BIKE-003', 'City Bike', 'Demo Brand', 'available', station_id
FROM stations
WHERE station_name = 'Monorail Station'
ON CONFLICT (qr_code) DO NOTHING;


-- =====================================================
-- 4. PRICING RULES
-- =====================================================

INSERT INTO pricing_rules
(rule_name, price_per_minute, effective_from, is_active, created_by_user_id)
SELECT
    'Standard Pricing',
    0.50,
    CURRENT_TIMESTAMP,
    TRUE,
    user_id
FROM users
WHERE email = 'admin@giu.edu.eg'
AND NOT EXISTS (
    SELECT 1 FROM pricing_rules
    WHERE rule_name = 'Standard Pricing'
);


-- =====================================================
-- 5. VERIFICATION CODES
-- =====================================================

INSERT INTO verification_codes
(user_id, code_hash, expires_at, attempts_count)
SELECT
    user_id,
    'demo_verification_hash',
    CURRENT_TIMESTAMP + INTERVAL '1 day',
    0
FROM users
WHERE email = 'rider@giu.edu.eg'
AND NOT EXISTS (
    SELECT 1
    FROM verification_codes
    WHERE user_id = users.user_id
      AND code_hash = 'demo_verification_hash'
);


-- =====================================================
-- 6. RENTALS
-- =====================================================

INSERT INTO rentals
(user_id, bike_id, pricing_rule_id, start_station_id,
 end_station_id, start_time, end_time, rental_status,
 duration_minutes, total_cost)
SELECT
    u.user_id,
    b.bike_id,
    p.pricing_rule_id,
    s1.station_id,
    s2.station_id,
    TIMESTAMPTZ '2026-11-14 10:00:00+02',
    TIMESTAMPTZ '2026-11-14 11:00:00+02',
    'completed',
    60,
    30.00
FROM users u
JOIN bikes b ON b.qr_code = 'BIKE-001'
JOIN pricing_rules p ON p.rule_name = 'Standard Pricing'
JOIN stations s1 ON s1.station_name = 'GIU Station'
JOIN stations s2 ON s2.station_name = 'Monorail Station'
WHERE u.email = 'rider@giu.edu.eg'
AND NOT EXISTS (
    SELECT 1 FROM rentals r
    WHERE r.user_id = u.user_id
      AND r.bike_id = b.bike_id
      AND r.start_time = TIMESTAMPTZ '2026-11-14 10:00:00+02'
);


-- =====================================================
-- 7. PAYMENTS
-- =====================================================

INSERT INTO payments
(rental_id, amount, payment_method, payment_status,
 transaction_reference, paid_at)
SELECT
    r.rental_id,
    30.00,
    'visa',
    'successful',
    'DEMO-VISA-TRANSACTION-001',
    TIMESTAMPTZ '2026-11-14 11:05:00+02'
FROM rentals r
JOIN users u ON u.user_id = r.user_id
WHERE u.email = 'rider@giu.edu.eg'
  AND r.start_time = TIMESTAMPTZ '2026-11-14 10:00:00+02'
  AND NOT EXISTS (
      SELECT 1 FROM payments p
      WHERE p.transaction_reference = 'DEMO-VISA-TRANSACTION-001'
  );


-- =====================================================
-- 8. RESERVATIONS
-- =====================================================

INSERT INTO reservations
(user_id, bike_id, station_id, reservation_time,
 expires_at, reservation_status)
SELECT
    u.user_id,
    b.bike_id,
    s.station_id,
    CURRENT_TIMESTAMP,
    CURRENT_TIMESTAMP + INTERVAL '30 minutes',
    'active'
FROM users u
JOIN bikes b ON b.qr_code = 'BIKE-002'
JOIN stations s ON s.station_name = 'GIU Station'
WHERE u.email = 'rider@giu.edu.eg'
AND NOT EXISTS (
    SELECT 1 FROM reservations r
    WHERE r.user_id = u.user_id
      AND r.bike_id = b.bike_id
      AND r.reservation_status = 'active'
);


-- =====================================================
-- 9. DAMAGE REPORTS
-- =====================================================

INSERT INTO damage_reports
(user_id, bike_id, rental_id, description, report_status)
SELECT
    u.user_id,
    b.bike_id,
    r.rental_id,
    'Demo report: minor brake issue',
    'pending'
FROM users u
JOIN bikes b ON b.qr_code = 'BIKE-001'
JOIN rentals r ON r.bike_id = b.bike_id
WHERE u.email = 'rider@giu.edu.eg'
  AND r.start_time = TIMESTAMPTZ '2026-11-14 10:00:00+02'
AND NOT EXISTS (
    SELECT 1 FROM damage_reports d
    WHERE d.bike_id = b.bike_id
      AND d.description = 'Demo report: minor brake issue'
);


-- =====================================================
-- 10. MAINTENANCE RECORDS
-- =====================================================

INSERT INTO maintenance_records
(bike_id, performed_by_user_id, damage_report_id,
 maintenance_description, maintenance_status, start_date)
SELECT
    b.bike_id,
    company.user_id,
    d.damage_report_id,
    'Demo maintenance: inspect and adjust brakes',
    'completed',
    TIMESTAMPTZ '2026-11-14 12:00:00+02'
FROM bikes b
JOIN users company ON company.email = 'company@giu.edu.eg'
JOIN damage_reports d ON d.bike_id = b.bike_id
WHERE b.qr_code = 'BIKE-001'
  AND d.description = 'Demo report: minor brake issue'
AND NOT EXISTS (
    SELECT 1 FROM maintenance_records m
    WHERE m.bike_id = b.bike_id
      AND m.maintenance_description =
          'Demo maintenance: inspect and adjust brakes'
);


-- =====================================================
-- 11. RENTAL POLICIES
-- =====================================================

INSERT INTO rental_policies
(policy_title, policy_content, version, is_active, created_by_user_id)
SELECT
    'Standard Rental Policy',
    'Users must follow bicycle safety rules and return bicycles to designated stations.',
    1,
    TRUE,
    user_id
FROM users
WHERE email = 'admin@giu.edu.eg'
AND NOT EXISTS (
    SELECT 1 FROM rental_policies
    WHERE policy_title = 'Standard Rental Policy'
      AND version = 1
);


-- =====================================================
-- 12. POLICY ACCEPTANCES
-- =====================================================

INSERT INTO policy_acceptances
(user_id, policy_id, accepted_at)
SELECT
    u.user_id,
    p.policy_id,
    CURRENT_TIMESTAMP
FROM users u
JOIN rental_policies p
    ON p.policy_title = 'Standard Rental Policy'
   AND p.version = 1
WHERE u.email = 'rider@giu.edu.eg'
AND NOT EXISTS (
    SELECT 1 FROM policy_acceptances pa
    WHERE pa.user_id = u.user_id
      AND pa.policy_id = p.policy_id
);


-- =====================================================
-- 13. LOYALTY REWARDS
-- =====================================================

INSERT INTO loyalty_rewards
(reward_name, description, points_required,
 reward_type, discount_value, is_active)
SELECT
    'Demo 10% Discount',
    'A sample loyalty reward for demonstration.',
    100,
    'percentage_discount',
    10.00,
    TRUE
WHERE NOT EXISTS (
    SELECT 1 FROM loyalty_rewards
    WHERE reward_name = 'Demo 10% Discount'
);


-- =====================================================
-- 14. USER REWARDS
-- =====================================================

INSERT INTO user_rewards
(user_id, reward_id, points_redeemed,
 reward_status, earned_at, redeemed_at)
SELECT
    u.user_id,
    rw.reward_id,
    100,
    'redeemed',
    TIMESTAMPTZ '2026-11-14 11:10:00+02',
    TIMESTAMPTZ '2026-11-14 11:15:00+02'
FROM users u
JOIN loyalty_rewards rw
    ON rw.reward_name = 'Demo 10% Discount'
WHERE u.email = 'rider@giu.edu.eg'
AND NOT EXISTS (
    SELECT 1 FROM user_rewards ur
    WHERE ur.user_id = u.user_id
      AND ur.reward_id = rw.reward_id
);


-- =====================================================
-- 15. LOYALTY POINTS TRANSACTIONS
-- =====================================================

-- Earn points from a completed rental

INSERT INTO loyalty_points_transactions
(user_id, rental_id, points_change, transaction_type)
SELECT
    u.user_id,
    r.rental_id,
    60,
    'earn'
FROM users u
JOIN rentals r ON r.user_id = u.user_id
WHERE u.email = 'rider@giu.edu.eg'
  AND r.start_time = TIMESTAMPTZ '2026-11-14 10:00:00+02'
AND NOT EXISTS (
    SELECT 1 FROM loyalty_points_transactions l
    WHERE l.user_id = u.user_id
      AND l.rental_id = r.rental_id
      AND l.transaction_type = 'earn'
);

-- Redeem points for a reward

INSERT INTO loyalty_points_transactions
(user_id, user_reward_id, points_change, transaction_type)
SELECT
    u.user_id,
    ur.user_reward_id,
    -100,
    'redeem'
FROM users u
JOIN user_rewards ur ON ur.user_id = u.user_id
JOIN loyalty_rewards rw ON rw.reward_id = ur.reward_id
WHERE u.email = 'rider@giu.edu.eg'
  AND rw.reward_name = 'Demo 10% Discount'
AND NOT EXISTS (
    SELECT 1 FROM loyalty_points_transactions l
    WHERE l.user_id = u.user_id
      AND l.user_reward_id = ur.user_reward_id
      AND l.transaction_type = 'redeem'
);


-- =====================================================
-- 16. EMERGENCY REQUESTS
-- =====================================================

INSERT INTO emergency_requests
(user_id, rental_id, description, latitude,
 longitude, request_status)
SELECT
    u.user_id,
    r.rental_id,
    'Demo emergency request for testing purposes.',
    29.987000,
    31.440000,
    'pending'
FROM users u
JOIN rentals r ON r.user_id = u.user_id
WHERE u.email = 'rider@giu.edu.eg'
  AND r.start_time = TIMESTAMPTZ '2026-11-14 10:00:00+02'
AND NOT EXISTS (
    SELECT 1 FROM emergency_requests e
    WHERE e.user_id = u.user_id
      AND e.description =
          'Demo emergency request for testing purposes.'
);

-- =====================================================
-- END OF SAMPLE DATA
-- =====================================================
