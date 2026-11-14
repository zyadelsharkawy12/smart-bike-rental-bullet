
-- Smart Bike Rental App
-- PostgreSQL Database Schema

-- 1. Users
CREATE TABLE users (
    user_id BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    full_name VARCHAR(100) NOT NULL,
    email VARCHAR(255) NOT NULL UNIQUE,
    password_hash TEXT NOT NULL,
    role VARCHAR(20) NOT NULL
        CHECK (role IN ('rider', 'admin', 'company')),
    phone_number VARCHAR(20),
    account_status VARCHAR(20) NOT NULL DEFAULT 'active'
        CHECK (account_status IN ('active', 'suspended', 'pending')),
    email_verified_at TIMESTAMPTZ,
    created_by_user_id BIGINT REFERENCES users(user_id),
    created_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP
);

-- 2. Verification Codes
CREATE TABLE verification_codes (
    verification_code_id BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    user_id BIGINT NOT NULL REFERENCES users(user_id),
    code_hash TEXT NOT NULL,
    expires_at TIMESTAMPTZ NOT NULL,
    used_at TIMESTAMPTZ,
    attempts_count INTEGER NOT NULL DEFAULT 0
        CHECK (attempts_count >= 0),
    created_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CHECK (expires_at > created_at)
);

-- 3. Stations
CREATE TABLE stations (
    station_id BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    station_name VARCHAR(100) NOT NULL,
    location_description TEXT NOT NULL,
    latitude NUMERIC(9,6)
        CHECK (latitude BETWEEN -90 AND 90),
    longitude NUMERIC(9,6)
        CHECK (longitude BETWEEN -180 AND 180),
    capacity INTEGER NOT NULL CHECK (capacity > 0),
    station_status VARCHAR(20) NOT NULL DEFAULT 'active'
        CHECK (station_status IN ('active', 'inactive', 'maintenance')),
    updated_by_user_id BIGINT REFERENCES users(user_id),
    created_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP
);

-- 4. Bikes
CREATE TABLE bikes (
    bike_id BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    qr_code VARCHAR(100) NOT NULL UNIQUE,
    model VARCHAR(100) NOT NULL,
    brand VARCHAR(100),
    bike_status VARCHAR(20) NOT NULL DEFAULT 'available'
        CHECK (bike_status IN ('available', 'rented', 'maintenance')),
    station_id BIGINT REFERENCES stations(station_id),
    updated_by_user_id BIGINT REFERENCES users(user_id),
    created_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CHECK (bike_status <> 'rented' OR station_id IS NULL)
);

-- 5. Pricing Rules
CREATE TABLE pricing_rules (
    pricing_rule_id BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    rule_name VARCHAR(100) NOT NULL,
    price_per_minute NUMERIC(10,2) NOT NULL
        CHECK (price_per_minute >= 0),
    effective_from TIMESTAMPTZ NOT NULL,
    effective_until TIMESTAMPTZ,
    is_active BOOLEAN NOT NULL DEFAULT TRUE,
    created_by_user_id BIGINT NOT NULL REFERENCES users(user_id),
    created_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CHECK (effective_until IS NULL OR effective_until > effective_from)
);




-- 6. Rentals
CREATE TABLE rentals (
    rental_id BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    user_id BIGINT NOT NULL REFERENCES users(user_id),
    bike_id BIGINT NOT NULL REFERENCES bikes(bike_id),
    pricing_rule_id BIGINT NOT NULL REFERENCES pricing_rules(pricing_rule_id),
    start_station_id BIGINT NOT NULL REFERENCES stations(station_id),
    end_station_id BIGINT REFERENCES stations(station_id),
    start_time TIMESTAMPTZ NOT NULL,
    end_time TIMESTAMPTZ,
    rental_status VARCHAR(20) NOT NULL DEFAULT 'active'
        CHECK (rental_status IN ('active', 'completed', 'cancelled')),
    duration_minutes INTEGER CHECK (duration_minutes >= 0),
    total_cost NUMERIC(10,2) CHECK (total_cost >= 0),
    created_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CHECK (end_time IS NULL OR end_time >= start_time),
    CHECK (
        rental_status <> 'completed'
        OR (end_time IS NOT NULL AND end_station_id IS NOT NULL)
    )
);

-- 7. Payments
CREATE TABLE payments (
    payment_id BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    rental_id BIGINT NOT NULL REFERENCES rentals(rental_id),
    amount NUMERIC(10,2) NOT NULL CHECK (amount > 0),
    payment_method VARCHAR(20) NOT NULL
        CHECK (payment_method IN ('visa')),
    payment_status VARCHAR(20) NOT NULL DEFAULT 'pending'
        CHECK (payment_status IN ('pending', 'successful', 'failed')),
    transaction_reference VARCHAR(255) UNIQUE,
    paid_at TIMESTAMPTZ,
    created_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP
);

-- 8. Reservations
CREATE TABLE reservations (
    reservation_id BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    user_id BIGINT NOT NULL REFERENCES users(user_id),
    bike_id BIGINT NOT NULL REFERENCES bikes(bike_id),
    station_id BIGINT NOT NULL REFERENCES stations(station_id),
    reservation_time TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
    expires_at TIMESTAMPTZ NOT NULL,
    reservation_status VARCHAR(20) NOT NULL DEFAULT 'active'
        CHECK (reservation_status IN ('active', 'cancelled', 'expired', 'converted')),
    rental_id BIGINT UNIQUE REFERENCES rentals(rental_id),
    CHECK (expires_at > reservation_time)
);

-- 9. Damage Reports
CREATE TABLE damage_reports (
    damage_report_id BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    user_id BIGINT NOT NULL REFERENCES users(user_id),
    bike_id BIGINT NOT NULL REFERENCES bikes(bike_id),
    rental_id BIGINT REFERENCES rentals(rental_id),
    description TEXT NOT NULL,
    report_status VARCHAR(20) NOT NULL DEFAULT 'pending'
        CHECK (report_status IN ('pending', 'under_review', 'resolved', 'rejected')),
    reviewed_by_user_id BIGINT REFERENCES users(user_id),
    reported_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
    resolved_at TIMESTAMPTZ,
    CHECK (resolved_at IS NULL OR resolved_at >= reported_at)
);

-- 10. Maintenance Records
CREATE TABLE maintenance_records (
    maintenance_id BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    bike_id BIGINT NOT NULL REFERENCES bikes(bike_id),
    performed_by_user_id BIGINT NOT NULL REFERENCES users(user_id),
    damage_report_id BIGINT REFERENCES damage_reports(damage_report_id),
    maintenance_description TEXT NOT NULL,
    maintenance_status VARCHAR(20) NOT NULL DEFAULT 'pending'
        CHECK (maintenance_status IN ('pending', 'in_progress', 'completed')),
    start_date TIMESTAMPTZ NOT NULL,
    end_date TIMESTAMPTZ,
    created_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CHECK (end_date IS NULL OR end_date >= start_date)
);




-- 11. Rental Policies
CREATE TABLE rental_policies (
    policy_id BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    policy_title VARCHAR(150) NOT NULL,
    policy_content TEXT NOT NULL,
    version INTEGER NOT NULL CHECK (version > 0),
    is_active BOOLEAN NOT NULL DEFAULT TRUE,
    created_by_user_id BIGINT NOT NULL REFERENCES users(user_id),
    created_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
    UNIQUE (policy_title, version)
);

-- 12. Policy Acceptances
CREATE TABLE policy_acceptances (
    acceptance_id BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    user_id BIGINT NOT NULL REFERENCES users(user_id),
    policy_id BIGINT NOT NULL REFERENCES rental_policies(policy_id),
    accepted_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
    UNIQUE (user_id, policy_id)
);

-- 13. Loyalty Rewards
CREATE TABLE loyalty_rewards (
    reward_id BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    reward_name VARCHAR(100) NOT NULL,
    description TEXT,
    points_required INTEGER NOT NULL CHECK (points_required > 0),
    reward_type VARCHAR(30) NOT NULL
        CHECK (reward_type IN ('fixed_discount', 'percentage_discount')),
    discount_value NUMERIC(10,2) NOT NULL CHECK (discount_value > 0),
    is_active BOOLEAN NOT NULL DEFAULT TRUE,
    created_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CHECK (reward_type <> 'percentage_discount' OR discount_value <= 100)
);

-- 14. User Rewards
CREATE TABLE user_rewards (
    user_reward_id BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    user_id BIGINT NOT NULL REFERENCES users(user_id),
    reward_id BIGINT NOT NULL REFERENCES loyalty_rewards(reward_id),
    points_redeemed INTEGER NOT NULL CHECK (points_redeemed >= 0),
    reward_status VARCHAR(20) NOT NULL DEFAULT 'available'
        CHECK (reward_status IN ('available', 'redeemed', 'expired')),
    earned_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
    redeemed_at TIMESTAMPTZ,
    CHECK (redeemed_at IS NULL OR redeemed_at >= earned_at)
);

-- 15. Loyalty Points Transactions
CREATE TABLE loyalty_points_transactions (
    points_transaction_id BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    user_id BIGINT NOT NULL REFERENCES users(user_id),
    rental_id BIGINT REFERENCES rentals(rental_id),
    user_reward_id BIGINT REFERENCES user_rewards(user_reward_id),
    points_change INTEGER NOT NULL CHECK (points_change <> 0),
    transaction_type VARCHAR(20) NOT NULL
        CHECK (transaction_type IN ('earn', 'redeem', 'adjustment')),
    created_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CHECK (
        (transaction_type = 'earn' AND points_change > 0)
        OR (transaction_type = 'redeem' AND points_change < 0)
        OR transaction_type = 'adjustment'
    )
);

-- 16. Emergency Requests
CREATE TABLE emergency_requests (
    emergency_request_id BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    user_id BIGINT NOT NULL REFERENCES users(user_id),
    rental_id BIGINT REFERENCES rentals(rental_id),
    description TEXT,
    latitude NUMERIC(9,6) CHECK (latitude BETWEEN -90 AND 90),
    longitude NUMERIC(9,6) CHECK (longitude BETWEEN -180 AND 180),
    request_status VARCHAR(20) NOT NULL DEFAULT 'pending'
        CHECK (request_status IN ('pending', 'in_progress', 'resolved', 'cancelled')),
    requested_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
    resolved_at TIMESTAMPTZ,
    CHECK (resolved_at IS NULL OR resolved_at >= requested_at)
);
