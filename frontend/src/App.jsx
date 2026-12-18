
import {
  BrowserRouter,
  Routes,
  Route,
  Navigate,
} from "react-router-dom";

import { AuthProvider } from "./context/AuthContext";
import ProtectedRoute from "./components/ProtectedRoute";
import PageLayout from "./components/PageLayout";

import Login from "./pages/Login";
import Register from "./pages/Register";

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
              <Route path="/stations" element={<Placeholder title="Stations" />} />
              <Route path="/bikes" element={<Placeholder title="Bikes" />} />
              <Route path="/unlock/:bikeId" element={<Placeholder title="Unlock Bike" />} />
              <Route path="/ride" element={<Placeholder title="Active Ride" />} />
              <Route path="/history" element={<Placeholder title="Ride History" />} />
              <Route path="/profile" element={<Placeholder title="Profile" />} />
              <Route path="/report" element={<Placeholder title="Report Damage" />} />
            </Route>
          </Route>

          {/* Admin Routes */}
          <Route element={<ProtectedRoute allowedRoles={["admin"]} />}>
            <Route element={<PageLayout />}>
              <Route path="/admin" element={<AdminHome />} />
              <Route path="/admin/stations" element={<AdminStations />} />
              <Route path="/admin/bikes" element={<AdminBikes />} />
              <Route path="/admin/reports" element={<Placeholder title="Manage Reports" />} />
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
