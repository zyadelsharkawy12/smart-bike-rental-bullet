# Milestone 3 – Database Review & Migration Report

**Project:** Smart Bike Rental App  
**Task:** US-002 – Database Review and Migration  
**Branch:** `feature/US-002-database-migration`  
**Prepared by:** Ahmed Mahmoud  
**Database:** PostgreSQL 16

---

## 1. Summary

The Milestone 2 database (16 tables, files `01`–`03` in `schema/`) was reviewed against the **Milestone 3 brief** (*Backend APIs & Endpoints*, section 3.1 Figure 2 "Reference ERD" and section 6 "Smart Lock and Live Location").

- **Result:** None of the required Milestone 3 fields existed, and the `qr_codes` table did not exist.
- **Action:** A migration script (`04_m3_migration.sql`) adds them **without recreating the database** and **without renaming or dropping** any existing table or column.
- **Testing:** The migration was tested on PostgreSQL 16. All 14 verification checks and all 10 constraint tests passed, and the brief's unlock → location → end-trip flow works on the migrated database (see section 6).

---

## 2. What Was Reviewed

| File | Content | Status |
|---|---|---|
| `schema/01_create_tables.sql` | 16 tables, primary keys, foreign keys, CHECK constraints | Runs without errors |
| `schema/02_constraints_indexes.sql` | 4 partial unique indexes + 2 search indexes | Runs without errors |
| `schema/03_seed_data.sql` | Demo data for all 16 tables | Runs without errors |
| `docs/Smart_Bike_Rental_ERD.png` | ERD | Matches the SQL tables |

---

## 3. Milestone 3 Requirement Check

| # | Requirement | Found in M2 database? | Action in migration |
|---|---|---|---|
| 1 | `bikes.lock_state` | ❌ Missing | Added – `VARCHAR(20)`, default 'locked', only 'locked' / 'unlocked'
| 2 | `bikes.lat` | ❌ Missing | Added – `NUMERIC(9,6)`, range −90 to 90 |
| 3 | `bikes.lng` | ❌ Missing | Added – `NUMERIC(9,6)`, range −180 to 180 |
| 4 | `bikes.location_updated_at` | ❌ Missing | Added – `TIMESTAMPTZ` |
| 5 | `qr_codes` table | ❌ Missing (only a single `bikes.qr_code` column exists) | Created with the brief's columns `qr_id`, `bike_id`, `payload`, `qr_data_url`, `is_active`; existing `bikes.qr_code` values copied into `payload` |
| 6 | `rentals.distance_km` | ❌ Missing | Added – `NUMERIC(8,2)`, ≥ 0 |
| 7 | `rentals.co2_saved_g` | ❌ Missing | Added – `NUMERIC(10,2)`, ≥ 0 |
| 8 | `rentals.calories_burned` | ❌ Missing | Added – `NUMERIC(10,2)`, ≥ 0 |
| 9 | `rentals.start_time` default | ❌ No default (the brief's unlock INSERT does not send `start_time`) | Default `CURRENT_TIMESTAMP` added |

---

## 4. Changes Made by the Migration

```mermaid
erDiagram
    BIKES ||--o{ QR_CODES : "has (1 active)"
    BIKES ||--o{ RENTALS : "used in"

    BIKES {
        BIGINT bike_id PK
        VARCHAR qr_code "existing - kept"
        VARCHAR bike_status "existing"
        VARCHAR lock_state "NEW"
        NUMERIC lat "NEW"
        NUMERIC lng "NEW"
        TIMESTAMPTZ location_updated_at "NEW"
    }
    QR_CODES {
        BIGINT qr_id PK "NEW TABLE"
        BIGINT bike_id FK
        VARCHAR payload UK
        TEXT qr_data_url
        BOOLEAN is_active
        TIMESTAMPTZ created_at
    }
    RENTALS {
        BIGINT rental_id PK
        BIGINT bike_id FK
        NUMERIC distance_km "NEW"
        NUMERIC co2_saved_g "NEW"
        NUMERIC calories_burned "NEW"
        TIMESTAMPTZ start_time "default NOW"
    }
```

### 4.1 `bikes` – new columns and rules
| Constraint | Rule |
|---|---|
| `chk_bikes_lock_state` | `lock_state` must be `locked` or `unlocked` |
| `chk_bikes_lat` / `chk_bikes_lng` | Valid GPS ranges (same rule as `stations` and `emergency_requests`) |
| `chk_bikes_lat_lng_pair` | `lat` and `lng` are saved together (both set or both empty) |
| `chk_bikes_location_time` | If a location is saved, `location_updated_at` must be set |

### 4.2 New table `qr_codes`
| Column | Type | Notes |
|---|---|---|
| `qr_id` | BIGINT identity | Primary key (name from the brief's ERD) |
| `bike_id` | BIGINT | FK → `bikes(bike_id)` |
| `payload` | VARCHAR(255) | Unique – the text inside the QR code; the app sends it as `qr_payload` when unlocking |
| `qr_data_url` | TEXT | QR image as a data URL, made by the `qrcode` npm package when an admin adds a bike |
| `is_active` | BOOLEAN | Default `TRUE` |
| `created_at` | TIMESTAMPTZ | Default now |

- **`idx_one_active_qr_per_bike`**: a bike can have only **one active** QR code. Old codes are kept as history.
- Existing codes (`BIKE-001`, `BIKE-002`, `BIKE-003`) were copied automatically from `bikes.qr_code` into `payload`.
- The brief's unlock check `SELECT 1 FROM qr_codes WHERE bike_id = $1 AND payload = $2 AND is_active` works unchanged.

### 4.3 `rentals` – trip statistics
`distance_km`, `co2_saved_g` and `calories_burned` are `NUMERIC` like in the brief's ERD. They are nullable (filled by `POST /rentals/:id/end`) and can never be negative.

`start_time` now defaults to the current time, because the brief's unlock code inserts a rental without `start_time`.

### 4.4 Missing indexes added
PostgreSQL does not index foreign keys automatically. The review found **29 foreign-key columns without an index**. The 9 used most by the application were indexed, plus one index on `bikes.bike_status`:

| Index | Used for |
|---|---|
| `idx_rentals_bike_id` | Rental history of a bike |
| `idx_payments_rental_id` | Payments of a rental |
| `idx_reservations_user_id` | A rider's reservations |
| `idx_verification_codes_user_id` | Email verification lookup |
| `idx_damage_reports_bike_id` | Damage reports of a bike |
| `idx_maintenance_records_bike_id` | Maintenance history of a bike |
| `idx_user_rewards_user_id` | A rider's rewards |
| `idx_loyalty_points_transactions_user` | A rider's points balance |
| `idx_emergency_requests_user_id` | A rider's emergency requests |
| `idx_bikes_bike_status` | Finding available bikes |

The remaining unindexed foreign keys are audit columns (`created_by_user_id`, `updated_by_user_id`, …) that the app rarely searches by, so they were left as they are.

---

## 5. Files Added

| File | Purpose |
|---|---|
| `schema/04_m3_migration.sql` | **The migration** – adds all Milestone 3 changes |
| `schema/05_m3_seed_data.sql` | Demo data for the new fields (station/bike coordinates, trip stats) |
| `schema/04_m3_migration_rollback.sql` | Undoes the migration (for testing only) |
| `schema/m3_verify_migration.sql` | Read-only check – every row should show `PASS` |
| `docs/M3_Database_Review.md` | This report |

**Run order:**
```
01_create_tables.sql
02_constraints_indexes.sql
03_seed_data.sql
04_m3_migration.sql      <- new
05_m3_seed_data.sql      <- new (optional demo data)
m3_verify_migration.sql  <- check
```

The migration is **idempotent**, so it can safely run more than once (on a re-run PostgreSQL only prints "already exists, skipping" notices). It runs inside one transaction, so if anything fails, nothing is applied.

---

## 6. Test Results (PostgreSQL 16)

### 6.1 Migration tests
| Test | Result |
|---|---|
| M2 scripts 01 → 03 run on an empty database | ✅ Pass |
| `04_m3_migration.sql` runs on the M2 database | ✅ Pass |
| `05_m3_seed_data.sql` runs | ✅ Pass |
| Running 04 and 05 a **second time** (idempotent) | ✅ Pass |
| `m3_verify_migration.sql` – 14 checks | ✅ 14 / 14 PASS |
| Existing data kept (3 bikes, 1 rental, all 16 tables) | ✅ Pass |
| Migration on a database **without** seed data (01, 02, 04) | ✅ Pass |
| Full run 01 → 05 on a fresh database | ✅ Pass |
| Rollback removes all M3 changes, M2 data untouched | ✅ Pass |
| Re-applying the migration after rollback | ✅ Pass |

### 6.2 Constraint tests (invalid data must be rejected)
| Test | Expected | Result |
|---|---|---|
| `lock_state = 'locked'` (uppercase) | Rejected | ✅ |
| `lock_state = 'locked'` (lowercase) | Accepted | ✅ |
| `lat = 95` | Rejected | ✅ |
| `lat` without `lng` | Rejected | ✅ |
| Location without `location_updated_at` | Rejected | ✅ |
| Negative `distance_km` | Rejected | ✅ |
| Negative `co2_saved_g` | Rejected | ✅ |
| Negative `calories_burned` | Rejected | ✅ |
| Second active QR code for the same bike | Rejected | ✅ |
| Duplicate QR `payload` | Rejected | ✅ |
| QR code for a bike that does not exist | Rejected | ✅ |


### 6.3 Brief flow test (section 6 of the brief, run on the migrated database)
| Step | SQL from the brief (with our column names) | Result |
|---|---|---|
| Check QR | `SELECT 1 FROM qr_codes WHERE bike_id = 3 AND payload = 'BIKE-003' AND is_active` | ✅ 1 row; fake QR → 0 rows |
| Unlock | `UPDATE bikes SET bike_status='rented', lock_state='unlocked', station_id=NULL` | ✅ |
| Start trip | `INSERT INTO rentals (...)` without `start_time` | ✅ time filled automatically |
| Lock status | `SELECT lock_state FROM bikes` | ✅ `unlocked` |
| Location | Exact brief SQL: `UPDATE bikes SET lat, lng, location_updated_at = NOW() ... RETURNING lat::float, lng::float` | ✅ |
| End trip | Save `distance_km`, `co2_saved_g`, `calories_burned`; bike back to `available` / `locked` | ✅ |
| `/me/stats` | `SUM(distance_km), SUM(co2_saved_g), SUM(calories_burned)` | ✅ |

### 6.4 Verification output
```
                          check_name                          | result
--------------------------------------------------------------+--------
 bikes.lock_state exists                                      | PASS
 bikes.lat exists                                             | PASS
 bikes.lng exists                                             | PASS
 bikes.location_updated_at exists                             | PASS
 qr_codes table exists                                        | PASS
 rentals.distance_km exists                                   | PASS
 rentals.co2_saved_g exists                                   | PASS
 rentals.calories_burned exists                               | PASS
 qr_codes has qr_id, bike_id, payload, qr_data_url, is_active | PASS
 lock_state uses locked / unlocked                            | PASS
 rentals.start_time has a default                             | PASS
 every bike has exactly one active QR code                    | PASS
 active QR code matches bikes.qr_code                         | PASS
 all 16 original tables still exist                           | PASS
```

---

## 7. Issues to Discuss with the Team Leader

These were **not changed**, because the task says existing names and structures must not be changed without discussion. The API team needs to know about them, because the brief's code snippets use different names:

| # | Brief snippet uses | Our database has | What the API must do |
|---|---|---|---|
| 1 | `bikes.status` = `'AVAILABLE'` / `'RENTED'` | `bikes.bike_status` = `'available'` / `'rented'` / `'maintenance'` (lowercase) | Use `bike_status` and lowercase values |
| 2 | `INSERT INTO rentals (user_id, bike_id, start_station_id)` | `pricing_rule_id` is **NOT NULL** | Also send the active `pricing_rule_id`, otherwise the INSERT fails (tested) |
| 3 | Active rental = `end_time IS NULL` | Also has `rental_status = 'active'` | Either works; better to use `rental_status`, which the unique indexes in `02` use |
| 4 | `stations.lat`, `stations.lng`, `stations.name` | `stations.latitude`, `stations.longitude`, `stations.station_name` | Use our names (bikes use `lat`/`lng` as the brief requires) |
| 5 | `damage_reports.report_id`, status `OPEN`/`RESOLVED` | `damage_report_id`, `report_status` = `pending`/`under_review`/`resolved`/`rejected` | Use our names and values |
| 6 | `bikes.type` | `bikes.brand` (no `type` column) | Not required by the endpoints; add only if the team wants it |

Other points:

7. **`bikes.qr_code` vs `qr_codes`:** The QR code is now stored in two places. Recommendation: the API uses `qr_codes.payload` only, and `bikes.qr_code` is removed in a later migration after the Team Leader agrees.
8. **`updated_at` is never updated automatically:** No trigger exists, so the API must set `updated_at` on every UPDATE.
9. **CO₂ and calorie formulas:** The brief puts them in `utils/sustainability.js` but gives no numbers. The demo data uses about 120 g CO₂ per km and 40 kcal per km. The rentals team should confirm.
10. **Station coordinates:** `05_m3_seed_data.sql` adds approximate demo values. Replace them with the real coordinates.
11. **README:** It has two sections numbered "8", and the team-member table is broken. The brief also asks for a new "Backend" section.

---

## 8. How to Test in pgAdmin

1. Open pgAdmin and connect to the project database (the one where 01–03 were run).
2. Open **Tools → Query Tool**.
3. Open `schema/04_m3_migration.sql` (folder icon) and press **Execute (F5)**. The expected message is *"Query returned successfully"*.
4. Do the same for `schema/05_m3_seed_data.sql`.
5. Open `schema/m3_verify_migration.sql` and press **F5**. All 14 rows should show **PASS**.
6. *(Optional)* To undo, run `schema/04_m3_migration_rollback.sql`.
