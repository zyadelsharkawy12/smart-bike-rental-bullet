
# Database Testing Report

## 1. Testing Objectives
The purpose of database testing is to verify that the database constraints and relationships work correctly.

## 2. Tests Performed

| Test | Expected Result |
|---|---|
| Insert a user with a duplicate email | Rejected |
| Insert a bike with an invalid station_id | Rejected |
| Insert a user with an invalid role | Rejected |
| Insert a bike with an invalid status | Rejected |
| Insert a payment with an invalid payment method | Rejected |
| Insert a rental with an invalid user_id | Rejected |

## 3. Database Relationships
The foreign key constraints ensure that records reference existing records in related tables.

## 4. Conclusion
These tests are designed to verify database integrity, valid relationships, and constraint enforcement.
