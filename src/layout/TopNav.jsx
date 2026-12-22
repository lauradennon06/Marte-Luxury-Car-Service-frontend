import { Link, NavLink, useNavigate } from "react-router";
import { useAuth } from "../auth/AuthContext";
import carIcon from "../assets/icon-car-parts/svg/carparts-16.svg";
import "../styles/TopNav.css";

export default function TopNav({ overlay, requestRide }) {
  const { token, logout, user } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate("/");
  };

  return (
    <nav className={`top-nav top-nav-overlay${overlay ? "" : " top-nav-standalone"}`}>
      <ul className="top-nav-menu">
        {!requestRide && (
          <li className="top-nav-ride-item">
            <NavLink to="/request-ride" className="top-nav-link top-nav-ride">
              <img className="top-nav-ride-car" src={carIcon} alt="" />
              <span className="top-nav-ride-label">Request Ride</span>
              <span className="top-nav-ride-arrow" aria-hidden="true" />
            </NavLink>
          </li>
        )}
        {!overlay && (
          <li>
            <NavLink to="/" end className="top-nav-link">
              Home
            </NavLink>
          </li>
        )}
        <li>
          <Link to="/#about" className="top-nav-link">
            About
          </Link>
        </li>
        <li>
          <NavLink to="/contact" className="top-nav-link">
            Contact
          </NavLink>
        </li>
        <li>
          <NavLink to="/view-rides" className="top-nav-link">
            View Rides
          </NavLink>
        </li>
        {token && user && user.role === "admin" && (
          <li>
            <NavLink to="/admin" className="top-nav-link">
              Admin Dashboard
            </NavLink>
          </li>
        )}
        {token && (
          <li>
            <button onClick={handleLogout} className="top-nav-link top-nav-btn">
              Logout
            </button>
          </li>
        )}
      </ul>
    </nav>
  );
}
