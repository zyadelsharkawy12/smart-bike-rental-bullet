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
