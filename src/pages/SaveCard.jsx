import { useEffect, useRef, useState } from "react";
import { useParams } from "react-router";
import CtaPhrase from "../components/CtaPhrase";
import { formatHourlyDuration } from "../hourlyDuration";
import { sandboxRequest, tokenizeForStorage, validSandboxConfig } from "../sandboxCard";
import "../styles/SaveCard.css";

const API = import.meta.env.VITE_API;

const SQUARE_SCRIPT = {
  sandbox: "https://sandbox.web.squarecdn.com/v1/square.js",
  production: "https://web.squarecdn.com/v1/square.js",
};

function loadSquareScript(environment) {
  const src = SQUARE_SCRIPT[environment];
  return new Promise((resolve, reject) => {
    if (!src || !["sandbox", "production"].includes(environment)) return reject(new Error("Unknown SDK."));
    const existing = document.querySelector(`script[src="${src}"]`);
    if (window.Square) return existing?.dataset.marteSdk === environment ? resolve() : reject(new Error("Unexpected SDK."));
    const script = existing ?? document.createElement("script");
    script.addEventListener("load", () => resolve());
    script.addEventListener("error", () =>
      reject(new Error("Unable to load the secure card form.")),
    );
    if (!existing) {
      script.dataset.marteSdk = environment;
      script.src = src;
      document.head.appendChild(script);
    }
  });
}

export default function SaveCard({ customerToken }) {
  const { token: legacyToken } = useParams();
  const sandbox = customerToken !== undefined;
  const token = sandbox ? customerToken : legacyToken;
  const [processing, setProcessing] = useState(false);
  const [accepted, setAccepted] = useState(false);
  const [session, setSession] = useState(null);
  const [loadError, setLoadError] = useState(null);
  const [formReady, setFormReady] = useState(false);
  const [consent, setConsent] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState(null);
  const [saved, setSaved] = useState(null);
  const cardRef = useRef(null);
  const busy = useRef(false);

  useEffect(() => {
    let cancelled = false;
    (async () => {
      try {
        if (sandbox) {
          const result = await sandboxRequest("card-session", token);
          if (cancelled) return;
          if (result.state === "completed") return setSaved({ amount: result.amount });
          if (result.status === 429) return setLoadError("Wait a minute, then reopen your original customer link.");
          if (result.state === "processing") return setProcessing(true);
          if (result.status !== 200 || !validSandboxConfig(result.data?.square)) {
            return setLoadError(result.status === 503 ? "Sandbox storage is disabled. Contact us." :
              "This quote is unavailable or expired. Request a current link. If you already submitted, contact us before retrying.");
          }
          setSession(result.data);
          return;
        }
        if (window.location.origin === "https://marte-luxury-frontend-staging.vercel.app") {
          return setLoadError("Reopen your current Sandbox customer link.");
        }
        const res = await fetch(`${API}/payments/card-session/${token}`);
        const json = await res.json();
        if (!res.ok) throw new Error(json.error || "Unable to load this page.");
        if (!cancelled) setSession(json.data);
      } catch {
        if (!cancelled) setLoadError("Unable to load your quote. Reopen the original link or contact us.");
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [token, sandbox]);

  const showForm = session && !session.alreadySaved && !saved && !processing && !loadError;

  useEffect(() => {
    if (!showForm) return;
    let cancelled = false;
    let card;

    (async () => {
      try {
        const { applicationId, locationId, environment } = session.square;
        await loadSquareScript(environment);
        if (cancelled) return;
        const payments = window.Square.payments(applicationId, locationId);
        card = await payments.card();
        if (cancelled) {
          card.destroy();
          return;
        }
        await card.attach("#card-container");
        cardRef.current = card;
        setFormReady(true);
      } catch {
        if (!cancelled) setLoadError("Unable to load the secure card form. Reopen the original link.");
      }
    })();

    return () => {
      cancelled = true;
      setFormReady(false);
      if (card) card.destroy();
      cardRef.current = null;
    };
  }, [showForm, session]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!consent || !accepted || !cardRef.current || busy.current) return;

    busy.current = true;
    setSubmitting(true);
    setSubmitError(null);
    let sent = false;
    try {
      const fields = new FormData(e.currentTarget);
      const sourceId = await tokenizeForStorage(cardRef.current,
        fields.get("givenName").trim(), fields.get("familyName").trim());
      sent = true;
      if (sandbox) {
        const result = await sandboxRequest("save-card", token, {
          sourceId, consent, quoteAccepted: accepted, authorizationVersion: "sandbox-v1",
        });
        if (result.state === "completed") setSaved({ amount: result.amount });
        else if (result.state === "declined") setSubmitError("Card declined. Try another Sandbox test card.");
        else if (result.status === 400) setLoadError("Session expired or unavailable. Contact us to verify your quote before retrying.");
        else setProcessing(true);
        return;
      }

      const res = await fetch(`${API}/payments/save-card`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          token,
          sourceId,
          consent: true,
        }),
      });
      const json = await res.json();
      if (!res.ok) throw new Error(json.error || "We couldn't save your card.");
      setSaved(json.data);
    } catch {
      if (sent && sandbox) setProcessing(true);
      else setSubmitError(sent ? "Unable to confirm card storage. Contact us before retrying." : "Unable to verify the card. Check the details.");
    } finally {
      busy.current = false;
      setSubmitting(false);
    }
  };

  async function checkResult() {
    setSubmitting(true);
    try {
      const result = await sandboxRequest("card-result", token);
      if (result.state === "completed") setSaved({ amount: result.amount });
      else if (result.status === 429) setSubmitError("Wait a minute before checking again. Do not resubmit.");
      else if (result.state === "processing") setSubmitError("Still processing. Please do not resubmit.");
      else setSubmitError("No confirmed result. Contact us before retrying or requesting a new link.");
    } catch {
      setSubmitError("Unable to check. Contact us before retrying.");
    } finally {
      setSubmitting(false);
    }
  }

  if (sandbox && (saved || processing)) return (
    <section className="save-card"><div className="save-card-container">
      <h1>{saved ? "Quote Accepted - Card Saved" : "Checking Card Storage"}</h1>
      {saved ? <p>You accepted the ${saved.amount} quote. Your Sandbox card was saved. No payment was collected. Your ride still requires final administrator approval.</p> :
        <>
          <p>Do not resubmit. Check your result here. Refreshing clears this session; reopen your original link or contact us if it expired. No payment was collected.</p>
          <button className="save-card-button" disabled={submitting} onClick={checkResult}>Check result</button>
          {submitError && <p role="status">{submitError}</p>}
        </>}
    </div></section>
  );

  if (loadError) {
    return (
      <section className="save-card">
        <div className="save-card-container">
          <h1>Save Your Card</h1>
          <p className="save-card-error" role="alert">
            {loadError}
          </p>
        </div>
      </section>
    );
  }

  if (!session) {
    return (
      <section className="save-card">
        <div className="save-card-container">
          <h1>Save Your Card</h1>
          <p>Loading…</p>
        </div>
      </section>
    );
  }

  const { ride } = session;
  const pickupDate = new Date(ride.pickup_date).toLocaleDateString("en-US", {
    weekday: "short",
    month: "short",
    day: "numeric",
    year: "numeric",
    timeZone: "UTC",
  });

  if (session.alreadySaved || saved) {
    return (
      <section className="save-card">
        <div className="save-card-container">
          <h1>Card Saved</h1>
          <p>
            Thank you, {ride.first_name}.{" "}
            {saved
              ? `Your ${saved.brand} card ending in ${saved.last4} is now on file. `
              : "A card is already on file for this ride. "}
            You have not been charged. We will review your booking and text you
            a ride confirmation shortly.
          </p>
        </div>
      </section>
    );
  }

  return (
    <section className="save-card">
      <div className="save-card-container">
        <h1>Save Your Card</h1>
        <p className="save-card-intro">
          {sandbox ? "Sandbox only. Use a Square test card, never a real card. " : `Hi ${ride.first_name}, `}
          <a href="https://squareup.com/us/en" target="_blank" rel="noopener noreferrer">
            Square
          </a>{" "}
          will hold your card on file. Final ride approval is separate.
        </p>

        <div className="save-card-summary">
          <div>
            <span>From</span> {ride.pickup_location}
          </div>
          <div>
            <span>{ride.hourly_duration ? "Requested hours" : "To"}</span>{" "}
            {ride.hourly_duration
              ? formatHourlyDuration(ride.hourly_duration)
              : ride.dropoff_location}
          </div>
          <div>
            <span>When</span> {pickupDate} at {ride.pickup_time}
          </div>
          <div className="save-card-total">
            <span>Quoted total</span> ${ride.total_cost}
          </div>
        </div>

        <form onSubmit={handleSubmit}>
          <label className="save-card-consent">
            <input type="checkbox" required checked={accepted} onChange={e => setAccepted(e.target.checked)} />
            <span>I accept the quoted price of ${ride.total_cost} for this ride.</span>
          </label>
          <label className="save-card-consent">Cardholder first name
            <input required name="givenName" autoComplete={sandbox ? "off" : "cc-given-name"} pattern=".*\S.*" />
          </label>
          <label className="save-card-consent">Cardholder last name
            <input required name="familyName" autoComplete={sandbox ? "off" : "cc-family-name"} pattern=".*\S.*" />
          </label>
          <div id="card-container" className="save-card-field" />

          <label className="save-card-consent">
            <input
              type="checkbox"
              checked={consent}
              onChange={(e) => setConsent(e.target.checked)}
            />
            <span>
              I authorize Marte Luxury Car Service LLC to save this card on file
              with Square. I understand no payment will be collected now. The card will not be charged without your consent. If
              you have a payment method you prefer to use, let us know in
              advance.
            </span>
          </label>

          {submitError && (
            <p className="save-card-error" role="alert">
              {submitError}
            </p>
          )}

          <button
            type="submit"
            className="save-card-button"
            disabled={!accepted || !consent || !formReady || submitting}
          >
            <span className="cta-arrow" aria-hidden="true" />
            <CtaPhrase>
              {submitting ? "Saving…" : "Save Card & Accept Quote"}
            </CtaPhrase>
          </button>
        </form>

        <p className="save-card-note">
          Your card details are entered into Square&apos;s secure form and are
          never stored on our servers. Please never text your card details.
        </p>
      </div>
    </section>
  );
}
