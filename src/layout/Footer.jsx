import { useState } from "react";
import { NavLink, Link, useNavigate } from "react-router";
import { useAuth } from "../auth/AuthContext";
import "../styles/Footer.css";

export default function Footer() {
  const { token, logout, user } = useAuth();
  const navigate = useNavigate();
  const [showAdminLogin, setShowAdminLogin] = useState(false);

  const handleLogout = () => {
    logout();
    navigate("/");
  };

  return (
    <footer className="footer">
      <div className="footer-nav-container">
        <ul className="footer-nav-menu">
          <li>
            <Link to="/" className="footer-nav-link">
              Home
            </Link>
          </li>
          <li>
            <Link to="/#about" className="footer-nav-link">
              About
            </Link>
          </li>
          <li>
            <NavLink to="/request-ride" className="footer-nav-link">
              Request Ride
            </NavLink>
          </li>
          <li>
            <NavLink to="/contact" className="footer-nav-link">
              Contact Us
            </NavLink>
          </li>
          <li>
            <NavLink to="/view-rides" className="footer-nav-link">
              View Rides
            </NavLink>
          </li>
          {token && user && user.role === "admin" && (
            <li>
              <NavLink to="/admin" className="footer-nav-link admin-link">
                Admin Dashboard
              </NavLink>
            </li>
          )}
          {token && (
            <li>
              <button
                onClick={handleLogout}
                className="footer-auth-btn logout-btn"
              >
                Logout
              </button>
            </li>
          )}
        </ul>
      </div>
      <div
        className="admin-login-trigger"
        onMouseEnter={() => setShowAdminLogin(true)}
        onMouseLeave={() => setShowAdminLogin(false)}
      >
        {!token && showAdminLogin && (
          <NavLink to="/login" className="admin-login-link">
            Admin Login
          </NavLink>
        )}
      </div>
      <div className="footer-content">
        <p>
          &copy; 2026 Marte Luxury Car Service LLC |{" "}
          <Link to="/privacy">Privacy Policy</Link> |{" "}
          <Link to="/terms">Terms of Service</Link>
        </p>
      </div>
    </footer>
  );
}
