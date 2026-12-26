import { useId, useState } from "react";
import { Link } from "react-router";
import CtaPhrase from "../components/CtaPhrase";
import luxurySuv from "../assets/cars/escalade.jpg";
import luxurySedan from "../assets/cars/mercedes.jpg";
import sprinter from "../assets/cars/sprinter.jpg";
import jetSprinter from "../assets/cars/jet-sprinter.jpg";
import wheelchairVan from "../assets/cars/sienna.jpg";
import rollsRoyce from "../assets/cars/rolls-royce.jpg";
import "../styles/HomePage.css";

const vehicles = [
  {
    name: "Luxury SUV",
    photo: luxurySuv,
    alt: "Black Cadillac Escalade",
    description:
      "Spacious, sophisticated transportation ideal for families, small groups, and passengers traveling with additional luggage.",
    models: "Cadillac Escalade, Chevrolet Suburban RST, Lincoln Navigator",
    passengers: "Up to 6",
    luggage: "Approximately 4–6 large suitcases",
    features: [
      "Premium leather seating",
      "Three rows of seating",
      "Multi-zone climate control",
      "Complimentary premium beverages",
      "Wi-Fi connectivity",
      "USB charging ports",
      "Tinted privacy windows",
      "Extended luggage space",
      "Child car seats upon request",
    ],
  },
  {
    name: "Luxury Sedan",
    photo: luxurySedan,
    alt: "Black Mercedes-Benz sedan",
    description:
      "Refined comfort for business travel, airport transfers, and everyday luxury transportation.",
    models:
      "Mercedes-Benz E-Class, Mercedes-Benz S-Class, Cadillac CT5, BMW 5 Series, BMW 7 Series",
    passengers: "Up to 3",
    luggage: "2 large suitcases and 1 carry-on",
    features: [
      "Premium leather seating",
      "Climate-controlled interior",
      "Complimentary premium beverages",
      "Wi-Fi connectivity",
      "USB charging ports",
      "Tinted windows",
      "Spacious rear seating",
      "Child car seats upon request",
    ],
  },
  {
    name: "Sprinter Van",
    photo: sprinter,
    alt: "Black Mercedes-Benz Sprinter",
    description:
      "Our standard Sprinter prioritizes passenger seating, making it a great fit for corporate events, group airport transfers, and special occasions.",
    models:
      "Mercedes-Benz Sprinter 2500, Mercedes-Benz Executive Sprinter, Mercedes-Benz Sprinter Extended",
    passengers: "Up to 16, depending on configuration",
    luggage: "Approximately 8–12 large suitcases, depending on configuration",
    features: [
      "Premium leather seating",
      "Individual captain's chairs",
      "Spacious high-roof interior",
      "Front and rear climate control",
      "Complimentary premium beverages",
      "Wi-Fi connectivity",
      "USB charging ports and power outlets",
      "Ambient interior lighting",
      "Entertainment system",
      "Tinted privacy windows",
      "Dedicated luggage compartment",
    ],
  },
  {
    name: "Jet Sprinter",
    photo: jetSprinter,
    alt: "Jet Sprinter interior with quilted leather seats, ambient lighting, and an entertainment screen",
    description:
      "Our most luxurious Sprinter puts space and comfort first. With fewer seats and room to stretch out, the Jet Sprinter brings private jet comfort to the road.",
    models: "Mercedes-Benz Sprinter with a luxury cabin conversion",
    passengers: "Models with up to 8 passenger seats",
    luggage: "Varies by configuration",
    features: [
      "Premium leather captain's chairs",
      "Spacious cabin layout with extra room to stretch out",
      "Ambient cabin lighting",
      "In-cabin entertainment screen",
    ],
  },
  {
    name: "Wheelchair Accessible Van",
    photo: wheelchairVan,
    alt: "Black Toyota Sienna with its wheelchair ramp extended",
    description:
      "Comfortable, inclusive transportation designed to accommodate passengers with mobility needs without compromising convenience or comfort.",
    models: "Toyota Sienna, Chrysler Pacifica, Honda Odyssey",
    passengers:
      "1 wheelchair passenger and approximately 2–4 additional passengers",
    luggage:
      "Approximately 2–3 suitcases, depending on wheelchair size and seating configuration",
    features: [
      "Side-entry or rear-entry wheelchair ramp",
      "Lowered floor for easier accessibility",
      "Wheelchair securement system",
      "Wheelchair occupant restraint system",
      "Accommodation for manual and compatible power wheelchairs",
      "Climate-controlled interior",
      "Complimentary beverages",
      "USB charging ports",
      "Tinted privacy windows",
      "Passenger boarding assistance",
    ],
  },
  {
    name: "Other",
    photo: rollsRoyce,
    alt: "Silver Rolls-Royce",
    description: "Use your imagination. If you can think it, we can find it.",
  },
];

function VehicleCard({ vehicle }) {
  const detailsId = useId();
  const [expanded, setExpanded] = useState(false);

  return (
    <article
      className="vehicle-card"
      onPointerLeave={(event) => {
        if (event.pointerType === "mouse") setExpanded(false);
      }}
      onKeyDown={(event) => {
        if (event.key === "Escape") setExpanded(false);
      }}
    >
      <div className="vehicle-preview">
        <button
          type="button"
          className="vehicle-photo"
          aria-label={vehicle.name}
          aria-expanded={expanded}
          aria-controls={detailsId}
          onPointerEnter={(event) => {
            if (event.pointerType === "mouse") setExpanded(true);
          }}
          onClick={() => setExpanded(!expanded)}
        >
          <img src={vehicle.photo} alt={vehicle.alt} />
        </button>
        <Link
          to="/request-ride"
          className="about-more"
          aria-label={`Book now: ${vehicle.name}`}
        >
          <CtaPhrase>Book now</CtaPhrase>
          <span className="cta-arrow" aria-hidden="true" />
        </Link>
      </div>
      <div className="vehicle-details" id={detailsId} aria-hidden={!expanded}>
        <div>
          <h2>{vehicle.name}</h2>
          <p>
            <em>{vehicle.description}</em>
          </p>
          {vehicle.features && (
            <>
              <p>
                <strong>Possible models:</strong> {vehicle.models}
              </p>
              <p>
                <strong>Passengers:</strong> {vehicle.passengers}
              </p>
              <p>
                <strong>Luggage:</strong> {vehicle.luggage}
              </p>
              <h3>Features and amenities</h3>
              <ul>
                {vehicle.features.map((feature) => (
                  <li key={feature}>{feature}</li>
                ))}
              </ul>
            </>
          )}
        </div>
      </div>
    </article>
  );
}

export default function OurVehicles() {
  return (
    <section className="about service-page">
      <h1>Our Vehicles</h1>
      <p className="about-intro vehicles-intro">
        Your booking includes a Suburban, Escalade or a similar SUV. Prefer
        another vehicle? Hover over or tap a photo to explore your options.
        Amenities and capacities vary by vehicle.
      </p>
      {vehicles.map((vehicle) => (
        <VehicleCard key={vehicle.name} vehicle={vehicle} />
      ))}
    </section>
  );
}
