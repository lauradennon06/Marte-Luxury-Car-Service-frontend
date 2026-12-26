import { Link } from "react-router";
import CtaPhrase from "../components/CtaPhrase";
import carSeat from "../assets/child-car-seat.jpg";
import climateControl from "../assets/climate-control.jpg";
import beverage from "../assets/beverage.jpg";
import wifi from "../assets/wifi.jpg";
import "../styles/HomePage.css";

export default function PersonalizedServices() {
  return (
    <section className="about service-page">
      <h1>Personalized Services and Comfort</h1>

      <div className="about-service">
        <img src={carSeat} alt="A smiling child buckled into a car seat" />
        <div>
          <h2>Traveling with little ones?</h2>
          <p>
            Leave the extra gear at home. Child car seats and booster seats are
            available upon request for $25. Let us know which type of seat you
            need when you book.
          </p>
        </div>
      </div>

      <div className="about-service">
        <img
          src={climateControl}
          alt="A hand adjusting the car's temperature dial"
        />
        <div>
          <h2>Just the right temperature...</h2>
          <p>
            Prefer a cool car on a summer afternoon or a warm one after a late
            flight? We&apos;ll set the temperature before pickup.
          </p>
        </div>
      </div>

      <div className="about-service">
        <img
          className="beverage-photo"
          src={beverage}
          alt="Still water, sparkling water and a can of Diet Coke"
        />
        <div>
          <h2>What&apos;s your favorite drink?</h2>
          <p>
            If you have a favorite sparkling water or another drink in mind, let
            us know ahead of time. We&apos;ll have it waiting for you refrigerated.
          </p>
        </div>
      </div>

      <div className="about-service">
        <img src={wifi} alt="A Wi-Fi sign framed by greenery and lanterns" />
        <div>
          <h2>Stay connected on the go...</h2>
          <p>
            Select vehicles have a Wi-Fi hotspot so you can catch up on email or
            keep the kids entertained. If you need Wi-Fi, mention it when you
            book so we can check availability.
          </p>
        </div>
      </div>

      <p className="about-intro">
        Add your preferences under Special Requests when you{" "}
        <Link to="/request-ride" className="about-booking">
          <CtaPhrase>request a ride</CtaPhrase>
          <span className="cta-arrow" aria-hidden="true" />
        </Link>
      </p>
    </section>
  );
}
