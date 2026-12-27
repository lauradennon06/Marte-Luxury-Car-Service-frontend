import { useState } from "react";

export default function DayBeforeConfirmation({ rideId, token }) {
  const [open, setOpen] = useState(false);
  const [sending, setSending] = useState(false);
  const [feedback, setFeedback] = useState("");

  async function send(event) {
    event.preventDefault();
    if (sending) return;
    const fields = Object.fromEntries(new FormData(event.currentTarget));
    setSending(true);
    setFeedback("");
    try {
      const response = await fetch(`${import.meta.env.VITE_API}/rides/${rideId}/day-before-confirmation`, {
        method: "POST",
        headers: { Authorization: `Bearer ${token}`, "Content-Type": "application/json" },
        body: JSON.stringify(fields),
      });
      if (!response.ok) {
        const body = response.headers.get("content-type")?.includes("application/json") ? await response.json() : {};
        throw new Error(body.error || "Unable to send confirmation. Check the messaging log before retrying.");
      }
      const result = await response.json();
      setOpen(false);
      setFeedback(result.delivery === "simulated"
        ? `Day-before confirmation simulated for ride #${rideId}. No SMS was sent. Refresh the Message Outbox to view it.`
        : `Day-before text submitted for ride #${rideId}.`);
    } catch (error) {
      setFeedback(error.message);
    } finally {
      setSending(false);
    }
  }

  return (
    <div className="day-before-confirmation">
      <button type="button" className="view-btn" aria-expanded={open} disabled={sending}
        onClick={() => { setOpen(!open); setFeedback(""); }}>
        {open ? "Close day-before text" : "Day-before confirmation text"}
      </button>
      {open && (
        <form onSubmit={send} className="schedule-form">
          <p>Send the customer the itinerary for ride #{rideId}. All fields are optional.</p>
          <label className="form-group">Driver name (optional)
            <input name="driverName" maxLength={100} disabled={sending} />
          </label>
          <label className="form-group">Driver phone (optional)
            <input type="tel" name="driverPhone" maxLength={30} disabled={sending} />
          </label>
          <label className="form-group">Vehicle type (optional)
            <input name="vehicleType" maxLength={60} disabled={sending} />
          </label>
          <label className="form-group">License plate number (optional)
            <input name="plateNumber" maxLength={20} disabled={sending} />
          </label>
          <button className="confirm-btn" disabled={sending}>{sending ? "Sending..." : "Send confirmation text"}</button>
        </form>
      )}
      <p role="status">{feedback}</p>
    </div>
  );
}
