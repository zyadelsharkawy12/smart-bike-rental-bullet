
# Loyalty and Rewards Management

## 1. Overview

The Loyalty and Rewards Management module allows riders to earn points through completed rentals and redeem these points for available rewards and discounts.

The system records all points earned, redeemed, and adjusted to maintain an accurate points balance for each rider.

## 2. Database Tables

### 2.1 loyalty_rewards

This table stores the rewards that riders can redeem using their loyalty points.

| Attribute | Description |
|---|---|
| reward_id | Primary key that uniquely identifies each reward |
| reward_name | Name of the reward |
| description | Description of the reward |
| points_required | Number of points required to redeem the reward |
| reward_type | Type of discount, such as fixed or percentage discount |
| discount_value | Monetary or percentage value of the discount |
| is_active | Indicates whether the reward is available |
| created_at | Date and time when the reward was created |

**Constraints:**
- `reward_id` is the Primary Key.
- `points_required` must be greater than zero.
- `reward_type` must be a valid reward type.
- Percentage discounts must not exceed 100.

### 2.2 user_rewards

This table records the rewards earned or redeemed by individual users.

| Attribute | Description |
|---|---|
| user_reward_id | Primary key that uniquely identifies the user reward record |
| user_id | Foreign key referencing the user |
| reward_id | Foreign key referencing the reward |
| points_redeemed | Number of points spent to obtain the reward |
| reward_status | Current status of the reward |
| earned_at | Date and time when the reward was obtained |
| redeemed_at | Date and time when the reward was redeemed |

**Constraints:**
- `user_reward_id` is the Primary Key.
- `user_id` references `users(user_id)`.
- `reward_id` references `loyalty_rewards(reward_id)`.
- `points_redeemed` must not be negative.

### 2.3 loyalty_points_transactions

This table stores the history of loyalty point transactions for each user.

| Attribute | Description |
|---|---|
| points_transaction_id | Primary key that uniquely identifies each transaction |
| user_id | Foreign key referencing the user |
| rental_id | Optional foreign key referencing the related rental |
| user_reward_id | Optional foreign key referencing the redeemed reward |
| points_change | Number of points added or deducted |
| transaction_type | Type of transaction: earn, redeem, or adjustment |
| created_at | Date and time when the transaction occurred |

**Constraints:**
- `points_transaction_id` is the Primary Key.
- `user_id` references `users(user_id)`.
- `rental_id` references `rentals(rental_id)`.
- `user_reward_id` references `user_rewards(user_reward_id)`.
- The transaction type must be valid.

## 3. Relationships

- One user can have multiple user reward records.
- One reward can be associated with multiple users.
- One user can have multiple loyalty points transactions.
- A rental can be associated with a points transaction when points are earned.
- A redeemed user reward can be associated with a points transaction.
- The many-to-many relationship between users and rewards is resolved through the `user_rewards` table.

## 4. Main Functionalities

### Rider
- Earn loyalty points from completed rentals.
- View the available rewards.
- Redeem points for rewards.
- View loyalty points transaction history.

### Admin
- Create and manage rewards.
- Set the points required for each reward.
- Activate or deactivate rewards.

## 5. Data Integrity

Primary Keys, Foreign Keys, and CHECK constraints are used to maintain data integrity and ensure that loyalty points and reward records remain consistent.

## 6. Conclusion

The Loyalty and Rewards Management module encourages riders to use the bike rental service by providing a points-based reward system and maintaining a complete history of loyalty transactions.
