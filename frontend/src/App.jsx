
import {
  BrowserRouter,
  Routes,
  Route,
  Navigate,
} from "react-router-dom";

import { AuthProvider } from "./context/AuthContext";
import ProtectedRoute from "./components/ProtectedRoute";

import History from "./pages/History";
import Profile from "./pages/Profile";

// Temporary pages until other team members finish their features
function Placeholder({ title }) {
  return (
    <div style={{ padding: "30px", fontFamily: "Arial" }}>
      <h1>Smart Bike Rental</h1>
      <h2>{title}</h2>
      <p>This page is under development.</p>
    </div>
  );
}

function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <Routes>
          {/* Public Routes */}
          <Route
            path="/"
            element={<Navigate to="/login" replace />}
          />

          <Route
            path="/login"
            element={<Placeholder title="Login" />}
          />

          <Route
            path="/register"
            element={<Placeholder title="Register" />}
          />

          {/* Rider Routes */}
          <Route element={<ProtectedRoute allowedRoles={["rider"]} />}>
            <Route
              path="/stations"
              element={<Placeholder title="Stations" />}
            />

            <Route
              path="/bikes"
              element={<Placeholder title="Bikes" />}
            />

            <Route
              path="/unlock/:bikeId"
              element={<Placeholder title="Unlock Bike" />}
            />

            <Route
              path="/ride"
              element={<Placeholder title="Active Ride" />}
            />

            {/* Khadiga - History */}
            <Route
              path="/history"
              element={<History />}
            />

            {/* Khadiga - Profile */}
            <Route
              path="/profile"
              element={<Profile />}
            />

            <Route
              path="/report"
              element={<Placeholder title="Report Damage" />}
            />
          </Route>

          {/* Admin Routes */}
          <Route element={<ProtectedRoute allowedRoles={["admin"]} />}>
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
              element={<Placeholder title="Manage Reports" />}
            />

            <Route
              path="/admin/stats"
              element={<Placeholder title="Admin Statistics" />}
            />
          </Route>

          {/* Not Found */}
          <Route
            path="*"
            element={<Placeholder title="404 - Page Not Found" />}
          />
        </Routes>
      </BrowserRouter>
    </AuthProvider>
  );
}

export default App;
