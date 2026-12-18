
import { useState } from "react";
import { NavLink, useNavigate } from "react-router-dom";
import { useAuth } from "../context/useAuth";
import InstallButton from "./InstallButton";
import "./Layout.css";

function Navbar() {
  const { user, role, logout } = useAuth();
  const navigate = useNavigate();
  const [menuOpen, setMenuOpen] = useState(false);

  const normalizedRole = role?.toLowerCase();
  const isAdmin = normalizedRole === "admin";

  const handleLogout = () => {
    logout();
    navigate("/login", { replace: true });
  };

  const links = isAdmin
    ? [
        { label: "Dashboard", path: "/admin" },
        { label: "Stations", path: "/admin/stations" },
        { label: "Bikes", path: "/admin/bikes" },
        { label: "Reports", path: "/admin/reports" },
        { label: "Statistics", path: "/admin/stats" },
      ]
    : [
        { label: "Stations", path: "/stations" },
        { label: "Bikes", path: "/bikes" },
        { label: "History", path: "/history" },
        { label: "Profile", path: "/profile" },
        { label: "Report", path: "/report" },
      ];

  return (
    <header className="navbar">
      <div className="navbar-inner">
        <NavLink
          to={isAdmin ? "/admin" : "/stations"}
          className="navbar-brand"
          onClick={() => setMenuOpen(false)}
        >
          <span className="navbar-logo">SB</span>
          <span>Smart Bike Rental</span>
        </NavLink>

        <button
          type="button"
          className="mobile-menu-button"
          onClick={() => setMenuOpen(!menuOpen)}
          aria-label="Toggle navigation menu"
          aria-expanded={menuOpen}
        >
          {menuOpen ? "✕" : "☰"}
        </button>

        <nav className={`navbar-links ${menuOpen ? "menu-open" : ""}`}>
          {links.map((link) => (
            <NavLink
              key={link.path}
              to={link.path}
              end={link.path === "/admin"}
              className={({ isActive }) =>
                `navbar-link ${isActive ? "active" : ""}`
              }
              onClick={() => setMenuOpen(false)}
            >
              {link.label}
            </NavLink>
          ))}

          <div className="navbar-user">
            <span className="navbar-user-name">
              {user?.full_name || "User"}
            </span>
            <span className="navbar-user-role">
              {normalizedRole || "account"}
            </span>
          </div>

          {/* US-021 PWA: "Install app" (hidden when already installed) */}
          <InstallButton />

          <button
            type="button"
            className="logout-button"
            onClick={handleLogout}
          >
            Logout
          </button>
        </nav>
      </div>
    </header>
  );
}

export default Navbar;
