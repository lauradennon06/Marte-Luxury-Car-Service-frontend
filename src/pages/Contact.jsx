import CtaPhrase from "../components/CtaPhrase";
import "../styles/Contact.css";

export default function Contact() {
  return (
    <section id="contact" className="contact">
      <div className="contact-container">
        <h1 className="contact-intro">Contact Us</h1>
        <p className="contact-availability">
          Available 24 hours a day, 7 days a week for your transportation needs
        </p>
        <div className="contact-methods-wrapper">
          <a href="tel:9149065308" className="contact-link">
            <span className="contact-action">
              <span className="cta-arrow" aria-hidden="true" />
              <CtaPhrase>call us</CtaPhrase>
            </span>
            (914) 906-5308
          </a>
          <a href="mailto:info@martecarservice.com" className="contact-link">
            <span className="contact-action">
              <span className="cta-arrow" aria-hidden="true" />
              <CtaPhrase>email us</CtaPhrase>
            </span>
            info@martecarservice.com
          </a>
        </div>
      </div>
    </section>
  );
}
