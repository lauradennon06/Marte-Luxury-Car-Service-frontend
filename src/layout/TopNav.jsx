import { useEffect, useRef } from "react";
import { Link, NavLink, useLocation, useNavigate } from "react-router";
import { useAuth } from "../auth/AuthContext";
import carIcon from "../assets/icon-car-parts/svg/carparts-16.svg";
import "../styles/TopNav.css";

const informationPages = [
  ["/booking-and-payment", "Booking & Payment"],
  ["/our-drivers", "Our Drivers"],
  ["/our-vehicles", "Our Vehicles"],
  ["/personalized-services", "Personalized Services & Comfort"],
  ["/hourly-chauffeur-services", "Hourly Chauffeur Services"],
  ["/executive-business-travel", "Executive Business Travel"],
  ["/security-services", "Security Services"],
  ["/airport-transportation", "Airport Transportation"],
  ["/contact", "Contact Us"],
  ["/privacy", "Privacy Policy"],
  ["/terms", "Terms of Service"],
];

function InformationMenu() {
  const menu = useRef(null);
  const location = useLocation();

  useEffect(() => {
    menu.current.open = false;
  }, [location]);

  useEffect(() => {
    function closeOutside(event) {
      if (!menu.current.contains(event.target)) menu.current.open = false;
    }

    document.addEventListener("pointerdown", closeOutside);
    document.addEventListener("focusin", closeOutside);
    return () => {
      document.removeEventListener("pointerdown", closeOutside);
      document.removeEventListener("focusin", closeOutside);
    };
  }, []);

  function handleKeyDown(event) {
    if (event.key === "Escape" && menu.current.open) {
      menu.current.open = false;
      menu.current.querySelector("summary").focus();
    }
  }

  return (
    <details ref={menu} className="top-nav-info" onKeyDown={handleKeyDown}>
      <summary className="top-nav-link">More</summary>
      <ul className="top-nav-dropdown">
        {informationPages.map(([path, label]) => (
          <li key={path}>
            <NavLink to={path}>{label}</NavLink>
          </li>
        ))}
      </ul>
    </details>
  );
}

export default function TopNav({ overlay, requestRide, rideLink }) {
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
            <Link to={rideLink} className="top-nav-link top-nav-ride">
              <img className="top-nav-ride-car" src={carIcon} alt="" />
              <span className="top-nav-pin" aria-hidden="true" />
              <span className="top-nav-ride-label">Request Ride</span>
              <span className="top-nav-ride-arrow" aria-hidden="true" />
            </Link>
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
        <li className="top-nav-rides-info">
          <NavLink to="/view-rides" className="top-nav-link">
            View Rides
          </NavLink>
          <InformationMenu />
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
