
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
import Bikes from "./pages/Bikes";
import Unlock from "./pages/Unlock";
import Ride from "./pages/Ride";
import RideSummary from "./pages/RideSummary";
import Report from "./pages/Report";
import AdminReports from "./pages/admin/AdminReports";
import History from "./pages/History";
import Profile from "./pages/Profile";

import AdminHome from "./pages/admin/AdminHome";
import AdminStations from "./pages/admin/AdminStations";
import AdminBikes from "./pages/admin/AdminBikes";
import AdminStats from "./pages/admin/AdminStats";

import "./App.css";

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
        <OfflineBanner />

        <Routes>
          <Route path="/" element={<Navigate to="/login" replace />} />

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
                element={<Unlock />}
              />

              <Route path="/ride" element={<Ride />} />
              <Route path="/ride-summary" element={<RideSummary />} />
              <Route path="/history" element={<History />} />
              <Route path="/profile" element={<Profile />} />
              <Route path="/report" element={<Report />} />
            </Route>
          </Route>

          {/* Admin Routes */}
          <Route element={<ProtectedRoute allowedRoles={["admin"]} />}>
            <Route element={<PageLayout />}>
              <Route path="/admin" element={<AdminHome />} />
              <Route path="/admin/stations" element={<AdminStations />} />
              <Route path="/admin/bikes" element={<AdminBikes />} />
              <Route path="/admin/reports" element={<AdminReports />} />
              <Route path="/admin/stats" element={<AdminStats />} />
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
  