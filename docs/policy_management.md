
# Policy Management Documentation

## 1. Overview

The Policy Management module allows the Admin to create, update, and manage the rental policies of the Smart Bike Rental App.

Riders must accept the active rental policies before using the bike rental service. The system stores each acceptance to keep a record of the user's agreement.

## 2. Database Tables

### 2.1 rental_policies

This table stores the rental policies created and managed by the Admin.

| Attribute | Description |
|---|---|
| policy_id | Primary key that uniquely identifies each policy |
| policy_title | Title of the policy |
| policy_content | Full content of the policy |
| version | Version number of the policy |
| is_active | Indicates whether the policy is currently active |
| created_by_user_id | Foreign key referencing the Admin in the users table |
| created_at | Date and time when the policy was created |

**Constraints:**
- `policy_id` is the Primary Key.
- `created_by_user_id` is a Foreign Key referencing `users(user_id)`.
- Each policy title and version combination must be unique.

### 2.2 policy_acceptances

This table records the policies accepted by riders.

| Attribute | Description |
|---|---|
| acceptance_id | Primary key that uniquely identifies each acceptance |
| user_id | Foreign key referencing the user who accepted the policy |
| policy_id | Foreign key referencing the accepted policy |
| accepted_at | Date and time when the policy was accepted |

**Constraints:**
- `acceptance_id` is the Primary Key.
- `user_id` is a Foreign Key referencing `users(user_id)`.
- `policy_id` is a Foreign Key referencing `rental_policies(policy_id)`.
- A user cannot accept the same policy version more than once.

## 3. Relationships

- One user (Admin) can create multiple rental policies.
- One rental policy can have multiple acceptance records.
- One user can have multiple policy acceptance records.
- The relationship between users and rental policies is many-to-many, resolved through the `policy_acceptances` table.

## 4. Main Functionalities

### Admin
- Create new rental policies.
- Update policy content by creating a new version.
- Activate or deactivate policies.
- Manage policy versions.

### Rider
- View active rental policies.
- Accept the required rental policies.
- The system records the acceptance date and time.

## 5. Data Integrity

The database uses Primary Keys, Foreign Keys, and UNIQUE constraints to maintain data integrity and prevent duplicate policy acceptance records.

## 6. Conclusion

The Policy Management module ensures that rental policies are properly managed and that rider acceptance records are stored in the database.
