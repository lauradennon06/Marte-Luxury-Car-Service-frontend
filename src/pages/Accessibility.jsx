import { Link } from "react-router";
import CtaPhrase from "../components/CtaPhrase";
import accessibleVan from "../assets/accessible-van.jpg";
import "../styles/HomePage.css";

export default function Accessibility() {
  return (
    <section className="about service-page">
      <h1>Accessible Transportation</h1>

      <div className="about-service">
        <img
          src={accessibleVan}
          alt="A wheelchair-accessible van with its ramp extended at the curb"
        />
        <div>
          <h2>Find a vehicle that fits your needs</h2>
          <p>
            Our wheelchair-accessible vans have ramps and wheelchair securement
            systems. We can check which vehicles accommodate your manual or
            power wheelchair and have room for anyone traveling with you and
            your luggage.
          </p>
        </div>
      </div>

      <section className="service-intro accessibility-booking">
        <div className="accessibility-booking-copy">
          <h2>How to request an accessible ride</h2>
          <ol>
            <li>
              Enter your trip details and choose{" "}
              <strong>Wheelchair Accessible</strong> under Select a Vehicle.
            </li>
            <li>
              In <strong>Special Requests</strong>, tell us what mobility device
              you use, whether you need to stay seated in it during the ride,
              and whether you need help boarding. Include the device dimensions
              if you know them.
            </li>
          </ol>
          <p>
            Before confirming your ride, we&apos;ll check that a suitable
            vehicle is available. For questions before booking,{" "}
            <Link to="/contact">contact us</Link>.
          </p>
          <Link to="/request-ride" className="about-booking">
            <CtaPhrase>Request an accessible ride</CtaPhrase>
            <span className="cta-arrow" aria-hidden="true" />
          </Link>
        </div>
      </section>
    </section>
  );
}
