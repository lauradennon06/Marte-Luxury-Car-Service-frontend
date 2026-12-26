import { useState } from "react";

export default function RideReviewRequest({ rideId, token }) {
  const [sending, setSending] = useState(false);
  const [sent, setSent] = useState(false);
  const [feedback, setFeedback] = useState("");

  async function send() {
    if (sending || sent || !window.confirm(
      "Send the thank-you and Google review text? Confirm the ride took place and the customer agreed to receive a review request by text.",
    )) return;

    setSending(true);
    setFeedback("");
    try {
      const response = await fetch(`${import.meta.env.VITE_API}/rides/${rideId}/review-request`, {
        method: "POST",
        headers: { Authorization: `Bearer ${token}`, "Content-Type": "application/json" },
        body: JSON.stringify({ rideCompleted: true, reviewSmsConsent: true }),
      });
      if (!response.ok) {
        const body = response.headers.get("content-type")?.includes("application/json") ? await response.json() : {};
        throw new Error(body.error || "Unable to send the review text. Check the messaging log before retrying.");
      }
      setSent(true);
      setFeedback("Thank-you and Google review text submitted.");
    } catch (error) {
      setFeedback(error.message);
    } finally {
      setSending(false);
    }
  }

  return (
    <div>
      <button type="button" className="view-btn" onClick={send} disabled={sending || sent}>
        {sending ? "Sending..." : "Send thank-you and Google review text"}
      </button>
      <p role="status">{feedback}</p>
    </div>
  );
}
