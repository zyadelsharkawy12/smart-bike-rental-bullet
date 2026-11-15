# Smart Bike Rental App

**GIU Software Engineering Project — Milestone 2: Database Design & Implementation**

## 1. Project Overview

The Smart Bike Rental App is a system designed to allow eligible GIU students to rent bicycles between designated stations, including the GIU campus and the Monorail station.

The system supports bicycle availability, reservations, rental tracking, payments, maintenance, loyalty rewards, and emergency assistance.

## 2. Database Overview

The database is implemented using **PostgreSQL** and contains 16 tables covering the main entities and relationships required by the system.

The database supports three user roles:

- **Rider:** Uses the system to rent bicycles and access its services.
- **Admin:** Manages users, application data, and system settings.
- **Company:** Manages bicycles, stations, and maintenance operations.

## 3. Entity Relationship Diagram (ERD)

The ERD illustrates the database entities, attributes, primary keys, foreign keys, and relationships.

- [View ERD Diagram (PNG)](docs/Smart_Bike_Rental_ERD.png)
- [Download Editable ERD (draw.io)](docs/Smart%20Bike%20Rental%20ERD.drawio)

## 4. Database Scripts

The SQL scripts are available in the `schema/` directory:

| File | Description |
|---|---|
| `01_create_tables.sql` | Creates the database tables and their initial constraints. |
| `02_constraints_indexes.sql` | Adds additional constraints and indexes. |
| `03_seed_data.sql` | Inserts sample data for testing. |

## 5. Technologies Used

- PostgreSQL
- pgAdmin 4
- draw.io
- GitHub

## 6. Repository Structure

```text
smart-bike-rental-bullet/
│
├── docs/
│   ├── Smart Bike Rental ERD.drawio
│   ├── Smart_Bike_Rental_ERD.png
│   └── README.md
│
├── schema/
│   ├── 01_create_tables.sql
│   ├── 02_constraints_indexes.sql
│   ├── 03_seed_data.sql
│   └── README.md
│
└── README.md
```

## 7. Project Scope

This milestone focuses on database design and implementation, including entity identification, ERD development, relational schema creation, constraints, indexes, and sample data.

Application development and API implementation are outside the scope of this milestone.


## 8. User Stories Traceability

The following table maps each database entity to the user stories it supports.

| Database Entity | Related User Stories |
|---|---|
| `users` | US-01, US-02, US-03, US-24 |
| `verification_codes` | US-01 |
| `bikes` | US-04, US-06, US-07, US-08, US-18, US-21, US-26 |
| `stations` | US-05, US-14, US-21 |
| `rentals` | US-09, US-10, US-11, US-14, US-15, US-23, US-27 |
| `payments` | US-13, US-23 |
| `reservations` | US-16 |
| `damage_reports` | US-18 |
| `maintenance_records` | US-18 |
| `pricing_rules` | US-11, US-23 |
| `rental_policies` | US-17 |
| `policy_acceptances` | US-17 |
| `loyalty_rewards` | US-22 |
| `user_rewards` | US-22 |
| `loyalty_points_transactions` | US-22 |
| `emergency_requests` | US-19 |

*Note: The mapping should be checked against the final accepted user stories and acceptance criteria before submission.*



## 8. Team Members

| Name | Role | contribution
|---|---|
| [Team Leader Name] | Zyad Elsharkawy |
| [Member 2] | Hesham Mohammed |
| [Member 3] | eyad samer |
| [Member 4] | youssef draz |
| [Member 5] | abdallah elhadidi |
| [Member 6] | ahmed mahmoud |
| [Member 7] | seif sewify | (ERD diagram)
| [Member 8] | kenzy ahmed |
| [Member 9] | adel elhamy |
| [Member 10] | khadiga osama |
## 9. Database Setup

The database is implemented using PostgreSQL.

### SQL Execution Order

Run the following scripts in order:

1. `schema/01_create_tables.sql`
2. `schema/02_constraints_indexes.sql`
3. `schema/03_seed_data.sql`

### Project Files

- `docs/` — ERD files and documentation.
- `schema/` — SQL scripts for database creation, constraints, indexes, and sample data.
- `README.md` — Project documentation.


## 10. Entity Relationship Diagram (ERD)

The database structure and relationships are illustrated in the ERD below.

![Smart Bike Rental ERD](docs/erd.png)

[View Editable ERD](docs/erd.drawio)


## 11. Entity-to-User-Story Traceability

| Entity | Related User Story |
|---|---|
| users | Rider registration, login, and account management |
| verification_codes | Rider email verification |
| stations | View and manage bike stations |
| bikes | View, rent, and manage bicycles |
| pricing_rules | View and manage rental pricing |
| rentals | Start, track, and end rentals |
| payments | Pay for bike rentals using Visa |
| reservations | Reserve a bicycle |
| damage_reports | Report bicycle damage |
| maintenance_records | Manage bicycle maintenance |
| rental_policies | Manage rental policies |
| policy_acceptances | Accept rental policies |
| loyalty_rewards | Manage loyalty rewards |
| user_rewards | Redeem loyalty rewards |
| loyalty_points_transactions | Earn and redeem loyalty points |
| emergency_requests | Submit emergency requests |

