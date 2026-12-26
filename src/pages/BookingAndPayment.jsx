import { Link } from "react-router";
import CtaPhrase from "../components/CtaPhrase";
import requestRide from "../assets/booking/request-ride.png";
import acceptQuote from "../assets/booking/accept-quote.png";
import confirmation from "../assets/booking/confirmation.png";
import dayBefore from "../assets/booking/day-before.png";
import meetChauffeur from "../assets/booking/meet-chauffeur.jpg";
import invoice from "../assets/booking/invoice.png";
import "../styles/HomePage.css";

const steps = [
  {
    title: "Step One",
    label: "Book",
    photo: requestRide,
    alt: "A hand holding a smartphone displaying the ride request form",
    description:
      "Easily request a ride and provide all your trip details. Simply choose whether you would like an invoice sent by text or email, and submit the request! We will follow up with a text message to provide you a quote. This will be the final cost of your ride excluding any optional gratuities, taxes, and Square's processing fee. There is never any hidden or surprise fees with our service.",
  },
  {
    title: "Step Two",
    label: "Accept Your Quote",
    photo: acceptQuote,
    alt: "Example quote with a trip summary and secure card entry fields",
    description:
      "To accept your quote, follow the link in your text and enter your card details. Square will hold your payment information on file but you will not be charged. Invoices are sent on completion of your ride. Once you have completed this step, simply await your booking confirmation.",
  },
  {
    title: "Step Three",
    label: "Get Confirmed",
    photo: confirmation,
    alt: "An iPhone displaying an example ride confirmation text",
    description:
      "We'll review your booking details and text you a ride confirmation. Once you receive this message its time to relax! Your ride is confirmed.",
  },
  {
    title: "Step Four",
    label: "Review Trip Details",
    photo: dayBefore,
    alt: "Example day-before text showing trip and chauffeur details",
    description:
      "The day before your ride, we'll send you a reminder with your trip details, and most importantly, your chauffeur's information. If anything has changed or you have special requests, let us know right away.",
  },
  {
    title: "Step Five",
    label: "Ride",
    photo: meetChauffeur,
    alt: "A chauffeur holding the rear car door open for a passenger",
    description:
      "Meet your chauffeur at the confirmed pickup location and enjoy your ride.",
  },
  {
    title: "Step Six",
    label: "Pay",
    photo: invoice,
    alt: "A phone displaying a Square invoice email with a Pay Invoice button",
    description:
      "After your ride, we'll send your Square invoice by text or email, whichever you chose when booking. Open the invoice to review the charges and pay securely through Square. You will have the option to leave a gratuity if desired, we want our drivers to earn your satisfaction.",
  },
];

export default function BookingAndPayment() {
  return (
    <section className="about service-page">
      <h1>Booking and Payment</h1>

      {steps.map(({ title, label, photo, alt, description }) => (
        <div className="about-service booking-step" key={title}>
          <div className="booking-step-photo">
            <span className="booking-step-label">{label}</span>
            <img src={photo} alt={alt} loading="lazy" />
          </div>
          <div className="booking-step-copy">
            <h2>{title}</h2>
            <p>{description}</p>
          </div>
        </div>
      ))}

      <Link to="/request-ride" className="about-more">
        <CtaPhrase>request a ride</CtaPhrase>
        <span className="cta-arrow" aria-hidden="true" />
      </Link>
    </section>
  );
}
