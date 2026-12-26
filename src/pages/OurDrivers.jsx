import { Link } from "react-router";
import CtaPhrase from "../components/CtaPhrase";
import driver from "../assets/driver-standing.jpg";
import door from "../assets/driver-door.jpg";
import assistance from "../assets/driver-assistance.jpg";
import "../styles/HomePage.css";

export default function OurDrivers() {
  return (
    <section className="about service-page">
      <h1>Our Drivers</h1>

      <div className="about-service">
        <img src={driver} alt="A chauffeur standing beside a black sedan" />
        <div>
          <h2>Background checks for every driver</h2>
          <p>
            Every chauffeur completes a background check before driving for
            Marte Luxury Car Service. That applies whether you&apos;re booking a
            ride for yourself, a family member or a visiting client.
          </p>
        </div>
      </div>

      <div className="about-service">
        <img src={door} alt="A chauffeur opening the rear passenger door" />
        <div>
          <h2>TLC licensed and insured</h2>
          <p>
            Every chauffeur carries insurance and holds a license from the
            New York City Taxi and Limousine Commission (TLC).
          </p>
        </div>
      </div>

      <div className="about-service">
        <img
          className="driver-assistance"
          src={assistance}
          alt="A chauffeur helping a passenger out of the car"
        />
        <div>
          <h2>The same care on every ride</h2>
          <p>
            We train every chauffeur to provide the same attentive service,
            from helping with your bags to making sure you&apos;re comfortable.
            Prefer a quiet ride or a cooler car? Just let your driver know.
          </p>
        </div>
      </div>

      <Link to="/request-ride" className="about-more">
        <CtaPhrase>book your ride</CtaPhrase>
        <span className="cta-arrow" aria-hidden="true" />
      </Link>
    </section>
  );
}
