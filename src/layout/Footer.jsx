import { NavLink, Link, useNavigate } from "react-router";
import { useAuth } from "../auth/AuthContext";
import SocialLinks from "../components/SocialLinks";
import "../styles/Footer.css";

export default function Footer({ rideLink }) {
  const { token, logout, user } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate("/");
  };

  return (
    <footer className="footer">
      <div className="footer-container">
        <div className="footer-brand">
          <h2 className="footer-brand-name">Marte Luxury</h2>
          <p className="footer-tagline">Premium transportation for the discerning traveler</p>
        </div>

        <nav className="footer-nav-section">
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
              <Link to={rideLink} className="footer-nav-link">
                Request Ride
              </Link>
            </li>
            <li>
              <NavLink to="/contact" className="footer-nav-link">
                Contact
              </NavLink>
            </li>
            <li>
              <NavLink to="/view-rides" className="footer-nav-link">
                View Rides
              </NavLink>
            </li>
          </ul>
        </nav>

        <SocialLinks />

        {token && (
          <div className="footer-auth-section">
            {user?.role === "admin" && (
              <NavLink to="/admin" className="footer-nav-link admin-link">
                Admin Dashboard
              </NavLink>
            )}
            <button onClick={handleLogout} className="footer-auth-btn logout-btn">
              Logout
            </button>
          </div>
        )}
      </div>

      <div className="footer-divider"></div>

      <div className="footer-bottom">
        <div className="footer-legal">
          <Link to="/privacy" className="footer-legal-link">
            Privacy Policy
          </Link>
          <span className="footer-legal-separator" aria-hidden="true">·</span>
          <Link to="/terms" className="footer-legal-link">
            Terms of Service
          </Link>
        </div>
        <p className="footer-copyright">
          &copy; 2026 Marte Luxury Car Service LLC
        </p>
      </div>
    </footer>
  );
}
