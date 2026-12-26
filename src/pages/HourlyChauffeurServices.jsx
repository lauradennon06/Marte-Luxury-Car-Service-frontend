import { Link } from "react-router";
import CtaPhrase from "../components/CtaPhrase";
import midtownTraffic from "../assets/midtown-traffic.jpg";
import wedding from "../assets/wedding-ceremony.jpg";
import statueOfLiberty from "../assets/statue-of-liberty.jpg";
import "../styles/HomePage.css";

export default function HourlyChauffeurServices() {
  return (
    <section className="about service-page">
      <header className="service-intro">
        <h1>Hourly Chauffeur Services</h1>
        <p className="hourly-intro-copy">
          Reserve a chauffeur to move with you throughout the day as directed.
          Hourly bookings are ideal for events, meetings, and sightseeing. The
          minimum booking is three hours. You will be invoiced based on the
          total hours your driver dedicates to your trip.
        </p>
        <Link to="/request-ride?service=hourly" className="about-booking">
          <CtaPhrase>Request hourly service</CtaPhrase>
          <span className="cta-arrow" aria-hidden="true" />
        </Link>
      </header>

      <div className="about-service">
        <img
          src={midtownTraffic}
          alt="Traffic in Midtown Manhattan seen from above at night"
        />
        <div>
          <h2>We&apos;re on the move...</h2>
          <p>
            Start at your hotel, head to a meeting with a client, and then
            continue to your next destination. Your chauffeur waits between
            stops, so you can use the drive to prepare for your next appointment
            instead of scheduling another ride.
          </p>
        </div>
      </div>

      <div className="about-service">
        <img
          src={wedding}
          alt="A couple holding hands during their wedding ceremony"
        />
        <div>
          <h2>Your big day, your schedule...</h2>
          <p>
            Going from the ceremony to photos and then to the reception? Plan
            the whole route with us in advance. If photos run long or you finish
            early, no problem. Your chauffeur is right there when you need them
            to be.
          </p>
        </div>
      </div>

      <div className="about-service">
        <img
          src={statueOfLiberty}
          alt="The Statue of Liberty with the Manhattan skyline behind it"
        />
        <div>
          <h2>Enjoy the city your way...</h2>
          <p>
            Spend the afternoon sightseeing, shopping or visiting family. Your
            chauffeur handles the rest. No waiting for rides or trains in
            between sites. When you&apos;re ready to move on, so are we.
          </p>
        </div>
      </div>

      <section className="service-intro">
        <Link to="/request-ride?service=hourly" className="about-booking">
          <CtaPhrase>Book now</CtaPhrase>
          <span className="cta-arrow" aria-hidden="true" />
        </Link>
      </section>
    </section>
  );
}
