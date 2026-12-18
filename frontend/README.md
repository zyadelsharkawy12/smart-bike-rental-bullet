
# Smart Bike Rental – Frontend

## Overview

The Smart Bike Rental frontend is a React Single Page Application (SPA) built with Vite.

It provides separate interfaces for Riders and Admins and communicates with the backend REST API.

## Technologies

- React
- Vite
- React Router
- Axios
- JWT Authentication
- React Leaflet
- HTML5 QR Code
- Progressive Web App (PWA)

## Requirements

- Node.js
- npm
- Smart Bike Rental Backend running locally

## Installation

Open a terminal inside the `frontend` directory and run:

```bash
npm install
```

## Environment Variables

Create a `.env` file inside the `frontend` directory.

Add:

```env
VITE_API_URL=http://localhost:3000/api
```

Do not commit the `.env` file to GitHub.

The `.env.example` file contains the example configuration.

## Running the Application

Start the development server:

```bash
npm run dev
```

Open the URL displayed in the terminal, usually:

```text
http://localhost:5173
```

## Production Build

To create a production build:

```bash
npm run build
```

To preview the production build locally:

```bash
npm run preview
```

## Project Structure

```text
frontend/
├── public/
│   ├── icons/
│   └── offline.html
├── src/
│   ├── api/
│   │   └── client.js
│   ├── components/
│   ├── context/
│   │   └── AuthContext.jsx
│   ├── pages/
│   │   └── admin/
│   ├── styles/
│   ├── App.jsx
│   ├── index.css
│   └── main.jsx
├── .env.example
├── index.html
├── package.json
└── vite.config.js
```

## Application Routes

| Page | Route | Access |
|---|---|---|
| Login | /login | Public |
| Register | /register | Public |
| Stations | /stations | Rider |
| Bikes | /bikes | Rider |
| Unlock Bike | /unlock/:bikeId | Rider |
| Active Ride | /ride | Rider |
| Ride History | /history | Rider |
| Profile | /profile | Rider |
| Report Damage | /report | Rider |
| Admin Dashboard | /admin | Admin |
| Admin Stations | /admin/stations | Admin |
| Admin Bikes | /admin/bikes | Admin |
| Admin Reports | /admin/reports | Admin |
| Admin Statistics | /admin/stats | Admin |

## Backend API

The frontend communicates with the backend through:

```text
http://localhost:3000/api
```

The API base URL is configured using `VITE_API_URL`.

## Authentication

- Users authenticate through the backend login endpoint.
- The backend returns a JWT token.
- Protected frontend routes check authentication and user roles.
- API requests use the JWT token for authorization.
- Backend middleware remains responsible for enforcing actual permissions.

## Development Workflow

1. Pull the latest changes from `main`.
2. Create a separate feature branch for your task.
3. Implement your assigned pages or components.
4. Test your changes locally.
5. Commit and push your feature branch.
6. Open a Pull Request targeting `main`.

## Team Notes

- Follow the shared brand colors and global styles.
- Reuse shared components whenever possible.
- Do not commit `.env` or `node_modules`.
- Coordinate changes to shared files with the Team Leader.
- All API integrations must follow the agreed backend endpoints.
