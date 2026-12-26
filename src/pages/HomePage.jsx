import { Link } from "react-router";
import CtaPhrase from "../components/CtaPhrase";
import airport from "../assets/airport-travel.jpg";
import executive from "../assets/executive-travel.jpg";
import wedding from "../assets/wedding-travel.jpg";
import family from "../assets/family-travel.jpg";
import suburban from "../assets/airport-suburban.webp";
import accessibleVan from "../assets/accessible-van.jpg";
import security from "../assets/security-travel.jpg";
import "../styles/HomePage.css";

const services = [
  {
    photo: airport,
    path: "/airport-transportation",
    alt: "A plane parked at an airport gate beside a jet bridge at sunset",
    description:
      "We specialize in airport transportation. Whether you're flying private through Teterboro (TEB),Westchester County (HPN), or traveling through JFK, LGA, or EWR, we've got you covered.",
  },
  {
    photo: executive,
    path: "/executive-business-travel",
    alt: "A passenger working on a laptop in the back seat",
    description: (
      <>
        We make executive travel easy.
        <br />
        Need Wi-Fi? Select vehicles have a hotspot so you can work on the go.
      </>
    ),
  },
  {
    photo: wedding,
    path: "/hourly-chauffeur-services",
    alt: "A groom helping his bride out of a car",
    description:
      "Our hourly chauffeur service makes travel simple for weddings, special events, and all-day trips.",
  },
  {
    photo: family,
    path: "/personalized-services",
    alt: "A child sleeping in a car seat during a family trip",
    description:
      "Personalized service comes naturally to us. We want you and your family to feel at home on every ride.",
  },
  {
    photo: suburban,
    photoClassName: "suburban-photo",
    path: "/our-vehicles",
    alt: "A black Chevrolet Suburban with the Manhattan skyline and Brooklyn Bridge lit up behind it",
    description:
      "Your booking includes only the newest SUV models. Looking for something different? We can help you find the right vehicle through our network.",
  },
  {
    photo: accessibleVan,
    path: "/accessibility",
    linkLabel: "Learn more about accessible rides",
    alt: "A wheelchair-accessible van with its ramp extended on a street lined with brownstones",
    description:
      "Accessibility is our priority. Our chauffeurs and wheelchair-accessible vehicles are here to help you get where you need to go.",
  },
  {
    photo: security,
    path: "/security-services",
    alt: "Two men in suits standing guard beside a black sedan",
    description:
      "Add a dedicated security professional to your ride. If safety is a concern, a trained professional will ensure you travel securely.",
  },
];

function ServiceLink({ path, label }) {
  return (
    <Link to={path} className="about-more" aria-label={label}>
      <span className="cta-arrow" aria-hidden="true" />
      <CtaPhrase>learn more</CtaPhrase>
    </Link>
  );
}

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
      <section id="about" className="about" aria-labelledby="about-title">
        <header className="about-intro">
          <h2 id="about-title">About our Company</h2>
          <p>
            <span className="about-brand">Marte Luxury Car Service</span> is a
            premium transportation company serving New York and the greater
            tri-state area. Our priority is to make your travel comfortable and
            safe while bringing a more personal touch to every ride.
          </p>
          <Link to="/our-drivers" className="about-more">
            <span className="cta-arrow" aria-hidden="true" />
            <CtaPhrase>learn about our drivers</CtaPhrase>
          </Link>
          <p>
            <span className="about-point">Point-to-point</span> transportation
            is our most requested service in New York. If you&apos;re tired of the
            apps and want a better way to get from point A to point B, learn
            more about our booking and payment process{" "}
            <Link
              to="/booking-and-payment"
              className="about-booking"
              aria-label="Learn about booking and payment here"
            >
              <CtaPhrase>here</CtaPhrase>
              <span className="cta-arrow" aria-hidden="true" />
            </Link>
            .
          </p>
          <Link to="/#services" className="about-explore">
            or <span>Explore more services</span>
            <svg viewBox="0 0 44 44" aria-hidden="true">
              <path
                d="M2 14.4C8 6.5 16 2 23.6 2C34 2 41.8 9.2 41.8 18.6C41.8 26.5 37.1 34 31 41.7M32.4 31Q33 36.5 31 41.7Q36 38 41.5 38.6"
                fill="none"
                stroke="currentColor"
                strokeWidth="4"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </svg>
          </Link>
        </header>
        {services.map(
          (
            { photo, photoClassName, alt, description, path, linkLabel },
            index,
          ) => (
            <div
              className="about-service"
              id={index === 0 ? "services" : undefined}
              key={photo}
            >
              <img
                className={photoClassName}
                src={photo}
                alt={alt}
                loading="lazy"
              />
              <div>
                <p>{description}</p>
                <ServiceLink path={path} label={linkLabel} />
              </div>
            </div>
          ),
        )}
      </section>
    </>
  );
}
