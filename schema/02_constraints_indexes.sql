-- Smart Bike Rental App
-- Additional Indexes

-- Prevent one bike from having multiple active rentals
CREATE UNIQUE INDEX IF NOT EXISTS
idx_one_active_rental_per_bike
ON rentals (bike_id)
WHERE rental_status = 'active';

-- Prevent one rider from having multiple active rentals
CREATE UNIQUE INDEX IF NOT EXISTS
idx_one_active_rental_per_user
ON rentals (user_id)
WHERE rental_status = 'active';

-- Prevent multiple active reservations for the same bike
CREATE UNIQUE INDEX IF NOT EXISTS
idx_one_active_reservation_per_bike
ON reservations (bike_id)
WHERE reservation_status = 'active';

-- Allow only one successful payment per rental
CREATE UNIQUE INDEX IF NOT EXISTS
idx_one_successful_payment_per_rental
ON payments (rental_id)
WHERE payment_status = 'successful';

-- Improve rental history searches
CREATE INDEX IF NOT EXISTS
idx_rentals_user_id
ON rentals (user_id);

-- Improve bike station searches
CREATE INDEX IF NOT EXISTS
idx_bikes_station_id
ON bikes (station_id);
