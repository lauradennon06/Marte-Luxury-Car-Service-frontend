import { Link } from "react-router";
import CtaPhrase from "../components/CtaPhrase";
import airport from "../assets/airport-travel.jpg";
import executive from "../assets/executive-travel.jpg";
import wedding from "../assets/wedding-travel.jpg";
import family from "../assets/family-travel.jpg";
import suburban from "../assets/suburban.jpg";
import accessibleVan from "../assets/accessible-van.jpg";
import security from "../assets/security-travel.jpg";
import "../styles/HomePage.css";

const services = [
  {
    photo: airport,
    alt: "A plane taking off outside an airport terminal",
    description:
      "We specialize in airport transportation. From JFK to EWR, we've got you covered.",
  },
  {
    photo: executive,
    alt: "A passenger working on a laptop in the back seat",
    description:
      "We make executive travel easy. Need Wi-Fi? Select vehicles have a hotspot so you can work on the go.",
  },
  {
    photo: wedding,
    alt: "A groom helping his bride out of a car",
    description:
      "Our hourly chauffeur service makes travel simple for weddings, special events, and all-day trips.",
  },
  {
    photo: family,
    alt: "A child sleeping in a car seat during a family trip",
    description:
      "Personalized service comes naturally to us. We want you and your family to feel at home on every ride.",
  },
  {
    photo: suburban,
    alt: "A black Chevrolet Suburban parked on a tree-lined residential street",
    description:
      "Your booking includes a Chevrolet Suburban or a similar SUV. Looking for something different? We can help you find the right vehicle through our network.",
  },
  {
    photo: accessibleVan,
    alt: "A wheelchair-accessible van with its ramp extended on a street lined with brownstones",
    description:
      "Accessibility is our priority. Our chauffeurs and wheelchair-accessible vehicles are here to help you get where you need to go.",
  },
  {
    photo: security,
    alt: "Two men in suits standing guard beside a black sedan",
    description:
      "Get there safely. Ask us about our drivers who are professionally trained to keep you safe.",
  },
];

export default function HomePage() {
  return (
    <>
      {/* Hero Section */}
      <section id="home" className="hero">
        <div className="hero-content">
          <h1 className="hero-title">
            <span className="hero-brand-name">Marte</span>{" "}
            <span className="hero-brand-name">Luxury</span>{" "}
            <span className="hero-service-name">Car Service</span>
          </h1>
          <p className="service-coverage">
            <span>New York City</span> <span aria-hidden="true">·</span>{" "}
            <span>New Jersey</span> <span aria-hidden="true">·</span>{" "}
            <span>Connecticut</span> <span aria-hidden="true">·</span>{" "}
            <span>Pennsylvania</span>
          </p>

          <Link to="/request-ride" className="cta-btn">
            <span className="cta-arrow" aria-hidden="true" />
            <CtaPhrase>Take a Ride With Us</CtaPhrase>
          </Link>
        </div>
      </section>

      {/* About Section */}
      <section id="about" className="about" aria-label="About Marte Luxury Car Service">
        <p className="about-intro">
          <span className="coral-frame">Marte Luxury Car Service</span> is a
          premium transportation company serving
          New York and the greater tri-state area.
        </p>
        {services.map(({ photo, alt, description }) => (
          <div className="about-service" key={photo}>
            <img src={photo} alt={alt} loading="lazy" />
            <div>
              <p>{description}</p>
              <span className="about-more">
                <span className="cta-arrow" aria-hidden="true" />
                <CtaPhrase>learn more</CtaPhrase>
              </span>
            </div>
          </div>
        ))}
      </section>
    </>
  );
}
