# Smart Bike Rental App

**GIU Software Engineering Project — Milestones 2, 3 & 4**

## 1. Project Overview

The Smart Bike Rental App is a web-based application designed to help university students rent bicycles from designated stations around the university and nearby transportation locations.

The system allows riders to find available bikes, unlock them, track active rides, view rental history, and manage their profiles.

Administrators can manage stations and bikes, monitor reports, and access system statistics.

The project includes database design and implementation, backend API development, and a React Progressive Web Application (PWA).

## 2. Technologies Used

### Frontend
- React.js
- Vite
- React Router
- Axios
- React Leaflet
- HTML5 QR Code
- CSS

### Backend
- Node.js
- Express.js
- PostgreSQL
- JSON Web Tokens (JWT)
- bcrypt

### Database & Development Tools
- PostgreSQL
- pgAdmin 4
- Git and GitHub
- draw.io
- Postman
- GitHub Copilot

### Progressive Web App
- Vite PWA Plugin
- Web App Manifest
- Service Worker
- Offline Support

## 3. Main System Features

### Rider Features
- User registration and login.
- Secure authentication using JWT.
- View available bicycle stations.
- View available bikes.
- Scan QR codes to unlock bikes.
- View active ride information.
- View ride summary.
- Access rental history.
- View and update profile information.
- Submit reports.

### Admin Features
- Admin authentication and protected access.
- Dashboard with system statistics.
- Manage bicycle stations.
- Manage bicycles and their statuses.
- View and manage reports.
- Monitor system information.

## 4. Frontend Application

The frontend is developed using React.js and Vite.

It provides a responsive interface for both riders and administrators.

### Main Pages

| Page | Description |
|---|---|
| Login | User authentication |
| Register | New account registration |
| Stations | Display available stations |
| Bikes | Display available bicycles |
| Unlock | QR-based bicycle unlocking |
| Active Ride | Display current ride information |
| Ride Summary | Display completed ride summary |
| History | Display previous rentals |
| Profile | View and update user information |
| Reports | Submit reports |
| Admin Dashboard | Display administrative statistics |
| Admin Stations | Manage stations |
| Admin Bikes | Manage bicycles |
| Admin Reports | View reports |
| Admin Statistics | Display system statistics |

### Frontend Setup

Navigate to the frontend directory:

```bash
cd frontend
```

Install dependencies:

```bash
npm install
```

Create a `.env` file based on `.env.example` and configure the backend API URL:

```env
VITE_API_URL=http://localhost:3000/api
```

Start the development server:

```bash
npm run dev
```

The frontend will normally be available at:

```text
http://localhost:5173
```

## 5. Backend & API Integration

The backend is developed using Node.js and Express.js.

It provides REST API endpoints for authentication, stations, bicycles, rentals, users, reports, and administration.

### Main API Modules

| Module | Main Functionality |
|---|---|
| Authentication | Registration and login |
| Stations | Retrieve and create stations |
| Bikes | Retrieve and manage bicycles |
| Rentals | Manage rental operations |
| Users | Profile and user statistics |
| Reports | Submit and retrieve reports |
| Administration | Dashboard statistics and management |

### Authentication

The application uses JSON Web Tokens (JWT) to authenticate users.

Protected routes require valid authentication, while administrative routes require the appropriate user role.

## 6. Database Design & Implementation

The project uses PostgreSQL as its relational database management system.

The database was designed to support the main operations of the Smart Bike Rental App.

### Database Information
- Database Management System: PostgreSQL
- Number of Main Tables: 16
- User Roles: Rider, Admin, and Company

### Entity Relationship Diagram

The database ERD is available in the following files:

- `docs/Smart_Bike_Rental_ERD.png`
- `docs/Smart Bike Rental ERD.drawio`

### SQL Scripts

The database implementation scripts are located in the `schema/` directory:

| File | Description |
|---|---|
| `01_create_tables.sql` | Creates database tables |
| `02_constraints_indexes.sql` | Adds constraints and indexes |
| `03_seed_data.sql` | Inserts initial sample data |

## 7. Progressive Web App (PWA)

The frontend includes Progressive Web App functionality to improve accessibility and provide basic offline support.

### PWA Features
- Web App Manifest.
- Service Worker registration.
- Installable application.
- Offline application shell.
- Offline fallback page.
- Offline status banner.
- Caching of supported GET requests.
- Protection against caching sensitive write operations.

The application supports opening its previously cached interface while offline. Operations that require the backend, such as login, bike unlocking, ending a ride, and submitting reports, require an internet connection.

### PWA Documentation

Additional setup and implementation details are available in:

`docs/PWA_SETUP.md`

PWA-related implementation evidence is available in:

`docs/copilot/`

## 8. Running the Project Locally

To run the complete application locally:

### Step 1: Start the Backend

Navigate to the backend project directory and install its dependencies.

Configure the backend environment variables and PostgreSQL connection.

Start the backend using the appropriate development script defined in the backend `package.json`.

The backend API is expected to run at:

```text
http://localhost:3000/api
```

### Step 2: Start the Frontend

Open another terminal:

```bash
cd frontend
npm install
npm run dev
```

### Step 3: Open the Application

Visit:

```text
http://localhost:5173
```

Make sure the backend server and PostgreSQL database are running before testing API-dependent features.

## 9. Testing

The project includes testing of frontend functionality, backend API integration, and PWA behavior.

Testing activities include:

- Authentication and login.
- Protected routes and role-based access.
- Stations and bikes data retrieval.
- QR-based unlocking.
- Active ride and ride summary.
- History and profile operations.
- Reports and administrative features.
- Production build verification.
- PWA installation and offline behavior.

Frontend production build can be checked using:

```bash
cd frontend
npm run build
```

The production preview can be started using:

```bash
npm run preview
```

## 10. User Stories Traceability

The application is organized around the project's user stories and functional modules.

| Module | Related Functionality |
|---|---|
| Authentication | Register and log in |
| Stations | Find available stations |
| Bikes | View bicycle availability |
| QR Unlock | Unlock a bicycle |
| Active Ride | Track an active rental |
| Ride Summary | View completed rental details |
| History | View previous rentals |
| Profile | Manage personal information |
| Reports | Submit and review reports |
| Admin Dashboard | Monitor system activity |
| PWA | Install and use the application with offline support |

## 11. Deployment

**Deployment Status: Pending**

The application is currently being tested locally.

A public HTTPS deployment link will be added after deployment.

The deployed frontend must be configured to communicate with the deployed backend API, and the backend must allow requests from the frontend origin.

## 12. Project Repository Structure

The repository contains the backend, frontend, database scripts, and project documentation.

```text
smart-bike-rental-bullet/
│
├── docs/
│   ├── Smart_Bike_Rental_ERD.png
│   ├── Smart Bike Rental ERD.drawio
│   ├── PWA_SETUP.md
│   └── copilot/
│
├── schema/
│   ├── 01_create_tables.sql
│   ├── 02_constraints_indexes.sql
│   └── 03_seed_data.sql
│
├── src/
│   ├── routes/
│   ├── controllers/
│   ├── services/
│   └── middleware/
│
├── frontend/
│   ├── public/
│   ├── src/
│   ├── package.json
│   └── .env.example
│
├── README.md
└── package.json
```

## 13. Team Members

The project was developed collaboratively by a team of ten members.

| Team Member | Assigned Module |
|---|---|
| Ziad Elsharkawy | Team Leader, React Setup & Integration |
| Seif Sewify | Authentication |
| Hesham Mohammed | Stations |
| Adel Elhamy | Bikes |
| Kenzy Ahmed | QR Unlock |
| Abdallah Elhadidi | Active Ride & Summary |
| Khadiga Osama | History & Profile |
| Eyad Samer | Reports |
| Youssef Draz | Admin Dashboard |
| Ahmed Mahmoud | PWA & Offline Features |

## 14. Repository

GitHub Repository:

https://github.com/zyadelsharkawy12/smart-bike-rental-bullet

---

**Smart Bike Rental App — GIU Software Engineering Project**