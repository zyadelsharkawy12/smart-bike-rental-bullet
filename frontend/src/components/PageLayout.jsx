
import { Outlet } from "react-router-dom";
import Navbar from "./Navbar";
import "./Layout.css";

function PageLayout() {
  return (
    <div className="app-layout">
      <Navbar />

      <main className="page-container">
        <Outlet />
      </main>

      <footer className="app-footer">
        <p>© {new Date().getFullYear()} Smart Bike Rental. All rights reserved.</p>
      </footer>
    </div>
  );
}

export default PageLayout;
