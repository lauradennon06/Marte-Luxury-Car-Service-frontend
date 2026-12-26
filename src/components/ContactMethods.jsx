import CtaPhrase from "./CtaPhrase";
import "../styles/Contact.css";

export default function ContactMethods() {
  return (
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
  );
}
