import {
  BrowserRouter,
  Routes,
  Route,
  Navigate,
} from "react-router-dom";

import { AuthProvider } from "./context/AuthContext.jsx";
import ProtectedRoute from "./components/ProtectedRoute";
import PageLayout from "./components/PageLayout";
import OfflineBanner from "./components/OfflineBanner";

import Login from "./pages/Login";
import Register from "./pages/Register";
import Stations from "./pages/Stations";
import Ride from "./pages/Ride";
import RideSummary from "./pages/RideSummary";
import Report from "./pages/Report";
import AdminReports from "./pages/admin/AdminReports";
import Bikes from "./pages/Bikes";

import "./App.css";

import History from "./pages/History";
import Profile from "./pages/Profile";

// Temporary pages until other team members finish their features
function Placeholder({ title }) {
  return (
    <div className="placeholder-page">
      <div className="placeholder-card">
        <div className="brand-mark">SB</div>
        <h1>Smart Bike Rental</h1>
        <h2>{title}</h2>
        <p>This page is currently under development.</p>
      </div>
    </div>
  );
}

function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        {/* US-021 PWA: shown on every page while the user is offline */}
        <OfflineBanner />
        <Routes>
          <Route
            path="/"
            element={<Navigate to="/login" replace />}
          />

          {/* Public Routes */}
          <Route path="/login" element={<Login />} />
          <Route path="/register" element={<Register />} />

          {/* Rider Routes */}
          <Route element={<ProtectedRoute allowedRoles={["rider"]} />}>
            <Route element={<PageLayout />}>
              <Route
                path="/stations"
                element={<Stations />} 
              />
              <Route
                path="/bikes"
                element={<Bikes />}
              />
              <Route
                path="/unlock/:bikeId"
                element={<Placeholder title="Unlock Bike" />}
              />

              <Route path="/ride" element={<Ride />} />
              <Route
                path="/ride-summary"
                element={<RideSummary />}
              />

              <Route
               path="/history"
               element={<History />}
              />
              <Route
           path="/profile"
           element={<Profile />}
              />
              <Route
                path="/report"
                element={<Report />}
              />
            </Route>
          </Route>

          {/* Admin Routes */}
          <Route element={<ProtectedRoute allowedRoles={["admin"]} />}>
            <Route element={<PageLayout />}>
              <Route
                path="/admin"
                element={<Placeholder title="Admin Dashboard" />}
              />
              <Route
                path="/admin/stations"
                element={<Placeholder title="Manage Stations" />}
              />
              <Route
                path="/admin/bikes"
                element={<Placeholder title="Manage Bikes" />}
              />
              <Route
                path="/admin/reports"
                element={<AdminReports />}
              />
              <Route
                path="/admin/stats"
                element={<Placeholder title="Admin Statistics" />}
              />
            </Route>
          </Route>

          <Route
            path="*"
            element={<Placeholder title="Page Not Found" />}
          />
        </Routes>
      </BrowserRouter>
    </AuthProvider>
  );
}

export default App;
