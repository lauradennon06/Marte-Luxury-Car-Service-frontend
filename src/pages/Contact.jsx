import ContactMethods from "../components/ContactMethods";
import SocialLinks from "../components/SocialLinks";
import "../styles/Contact.css";

export default function Contact() {
  return (
    <section id="contact" className="contact">
      <div className="contact-container">
        <h1 className="contact-intro">
          <span>Contact Us</span>
        </h1>
        <p className="contact-availability">
          Available 24 hours a day, 7 days a week for your transportation needs
        </p>
        <ContactMethods />
        <h2 className="contact-social-heading">Connect with us!</h2>
        <SocialLinks />
      </div>
    </section>
  );
}
