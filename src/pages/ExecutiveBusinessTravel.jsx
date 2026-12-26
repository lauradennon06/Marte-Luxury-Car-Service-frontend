import { Link } from "react-router";
import CtaPhrase from "../components/CtaPhrase";
import executive from "../assets/executive-travel.jpg";
import airport from "../assets/airport-travel.jpg";
import city from "../assets/custom.jpg";
import suburban from "../assets/airport-suburban.webp";
import invoicing from "../assets/business-invoicing.jpg";
import "../styles/HomePage.css";

export default function ExecutiveBusinessTravel() {
  return (
    <section className="about service-page">
      <h1>Executive Business Travel</h1>

      <div className="about-service">
        <img
          src={executive}
          alt="A passenger working on a laptop in the back seat"
        />
        <div>
          <h2>Make the ride your own...</h2>
          <p>
            Need to review a presentation or catch up on email? Select vehicles
            have a Wi-Fi hotspot. Mention Wi-Fi in Special Requests. If you&apos;d
            rather have a quiet ride before your next meeting, just let us know.
          </p>
        </div>
      </div>

      <div className="about-service">
        <img src={airport} alt="A plane at the terminal at sunset" />
        <div>
          <h2>From the airport to the office...</h2>
          <p>
            Flying into JFK, LGA, or EWR? Include your flight information when
            you book. Your driver will track your arrival and coordinate a
            curbside pickup. Tell us when your first meeting starts so we can
            help plan the trip.
          </p>
          <Link to="/airport-transportation" className="about-more">
            <CtaPhrase>airport travel</CtaPhrase>
            <span className="cta-arrow" aria-hidden="true" />
          </Link>
        </div>
      </div>

      <div className="about-service">
        <img
          src={city}
          alt="A traveler with a briefcase beside a sedan in the city"
        />
        <div>
          <h2>One meeting or a full day?</h2>
          <p>
            Book a point-to-point ride for a client lunch or ask about hourly
            chauffeur service for a day of meetings. Share your stops, meeting
            times and expected finish so we can plan for the time you need
            between appointments.
          </p>
          <Link to="/hourly-chauffeur-services" className="about-more">
            <CtaPhrase>hourly service</CtaPhrase>
            <span className="cta-arrow" aria-hidden="true" />
          </Link>
        </div>
      </div>

      <div className="about-service">
        <img
          className="suburban-photo"
          src={suburban}
          alt="A black Chevrolet Suburban with the Manhattan skyline and Brooklyn Bridge lit up behind it"
        />
        <div>
          <h2>Bring the team or welcome a client</h2>
          <p>
            Booking for a visiting client? Let us know who we&apos;re picking up and
            who should receive ride updates. For a team heading to a conference,
            share your passenger count and luggage needs. Select your preferred
            vehicle and we&apos;ll make it happen.
          </p>
          <Link to="/request-ride" className="about-more">
            <CtaPhrase>request a ride</CtaPhrase>
            <span className="cta-arrow" aria-hidden="true" />
          </Link>
        </div>
      </div>

      <div className="about-service">
        <img
          src={invoicing}
          alt="A man holding a credit card beside his laptop"
        />
        <div>
          <h2>Payment made easy...</h2>
          <p>
            Our post trip invoicing makes it easy for your company to book rides
            for all your employees. We send all your invoices through Square so
            your team can manage payments in one place.
          </p>
          <p>
            Find out more about our booking and payment policies{" "}
            <Link
              to="/booking-and-payment"
              className="about-booking"
              aria-label="Read our booking and payment policies here"
            >
              <CtaPhrase>here</CtaPhrase>
              <span className="cta-arrow" aria-hidden="true" />
            </Link>
          </p>
        </div>
      </div>
    </section>
  );
}
