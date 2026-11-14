
-- Smart Bike Rental App
-- Sample Data

-- 1. Users
INSERT INTO users (full_name, email, password_hash, role, account_status)
VALUES
('Demo Rider', 'rider@giu.edu.eg', 'demo_hash_rider', 'rider', 'active'),
('Demo Admin', 'admin@giu.edu.eg', 'demo_hash_admin', 'admin', 'active'),
('Demo Company', 'company@giu.edu.eg', 'demo_hash_company', 'company', 'active')
ON CONFLICT (email) DO NOTHING;

-- 2. Stations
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

-- 3. Bikes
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

-- 4. Pricing Rules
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

