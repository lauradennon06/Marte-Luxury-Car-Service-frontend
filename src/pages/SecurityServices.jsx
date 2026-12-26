import { Link } from "react-router";
import CtaPhrase from "../components/CtaPhrase";
import securityPhoto from "../assets/security-travel.jpg";
import "../styles/HomePage.css";

export default function SecurityServices() {
  return (
    <section className="about service-page">
      <h1>Security Add-On</h1>
      <section className="service-intro" id="security-booking">
        <h2>Get there safely</h2>
        <img
          className="security-photo"
          src={securityPhoto}
          alt="Two security professionals in suits standing beside a black sedan"
        />
        <p>
          Add a dedicated security professional to your ride. Your chauffeur
          handles transportation, and a trained security professional ensures
          your safety throughout the trip.
        </p>
        <p>
          Request this add-on in advance so we can coordinate your security
          needs. Mention the security add-on in Special Requests when booking
          your ride.
        </p>
        <Link to="/request-ride" className="about-booking">
          <CtaPhrase>Book now</CtaPhrase>
          <span className="cta-arrow" aria-hidden="true" />
        </Link>
      </section>
    </section>
  );
}
