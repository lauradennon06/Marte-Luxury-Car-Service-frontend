import { Link } from "react-router";
import CtaPhrase from "../components/CtaPhrase";
import travelers from "../assets/airport-travelers.jpg";
import flightBoard from "../assets/airport-flight-board.jpg";
import suburban from "../assets/airport-suburban.webp";
import privateJet from "../assets/private-jet.jpg";
import transferPassenger from "../assets/airport-transfer-passenger.jpg";
import "../styles/HomePage.css";

export default function AirportTransportation() {
  return (
    <section className="about service-page airport-transportation">
      <h1>
        Your rides to and from the airport just got a whole lot easier......
      </h1>

      <div className="about-service">
        <img
          src={travelers}
          alt="Travelers waiting in line with their luggage at the airport"
        />
        <div>
          <h3>Curbside Service...</h3>
          <p>
            Skip the confusion and lines when it comes to booking a ride at the
            airport. Our drivers will coordinate the best pick up spot for you,
            and meet you curbside.
          </p>
        </div>
      </div>

      <div className="about-service">
        <img
          src={flightBoard}
          alt="A couple checking the airport departures board"
        />
        <div>
          <h3>On time is the best time...</h3>
          <p>
            We&apos;re the best flight trackers!
            <br />
            Simply include your flight information in the booking and our
            drivers will automatically know to stay up to date on your departure
            or arrival times.
          </p>
        </div>
      </div>

      <div className="about-service">
        <img
          className="suburban-photo"
          src={suburban}
          alt="A black Chevrolet Suburban with the Manhattan skyline and Brooklyn Bridge lit up behind it"
        />
        <div>
          <h3>No upgrades necessary...</h3>
          <p>
            Newest SUV models are our standard vehicle selection. So whether
            need space for luggage, several passengers or just want a smooth
            ride, we&apos;ve got you covered.
          </p>
          <p className="airport-vehicle-options">
            Prefer a different model? Check out all our vehicle options{" "}
            <Link to="/our-vehicles" className="about-booking">
              <CtaPhrase>here</CtaPhrase>
              <span className="cta-arrow" aria-hidden="true" />
            </Link>
          </p>
        </div>
      </div>

      <div className="about-service">
        <img
          src={privateJet}
          alt="Two passengers walking toward a private jet at sunset"
          loading="lazy"
        />
        <div>
          <h2>Flying private? We&apos;ll meet you there...</h2>
          <p>
            We offer chauffeur service to and from Teterboro Airport (TEB),
            Westchester County Airport (HPN), and other private aviation
            airports in the tri-state area. Include your private terminal (FBO)
            when you book so your chauffeur can meet you at the right spot.
          </p>
        </div>
      </div>

      <div className="about-service">
        <img
          src={transferPassenger}
          alt="A traveler with luggage beside a car outside an airport terminal"
        />
        <div>
          <h3>Complicated travel Day?</h3>
          <p>
            Airport transfers can be tricky, but we know our way around. Our
            drivers will coordinate with you to ensure a smooth and timely ride,
            no matter your flight schedule.
          </p>
          <Link
            to="/request-ride?service=airport-transfer"
            className="about-more"
          >
            <CtaPhrase>book now</CtaPhrase>
            <span className="cta-arrow" aria-hidden="true" />
          </Link>
        </div>
      </div>
    </section>
  );
}
