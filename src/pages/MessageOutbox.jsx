import { useEffect, useState } from "react";
import { useAuth } from "../auth/AuthContext";

const endpoint = `${import.meta.env.VITE_API}/staging/outbox`;
const origin = "https://marte-luxury-frontend-staging.vercel.app";

async function outbox(token, path = "", body) {
  const response = await fetch(endpoint + path, {
    method: path ? "POST" : "GET",
    headers: { Authorization: `Bearer ${token}`, "Content-Type": "application/json" },
    body: JSON.stringify(body),
    cache: "no-store",
  });
  if (!response.ok) {
    const problem = response.headers.get("content-type")?.includes("application/json")
      ? await response.json() : null;
    throw new Error(problem?.error || "Outbox unavailable. Check your staging admin session.");
  }
  return response.json();
}

export default function MessageOutbox({ token, rides }) {
  const [messages, setMessages] = useState(null);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const [refresh, setRefresh] = useState(0);
  useEffect(() => {
    let active = true;
    setMessages(null);
    setError("");
    outbox(token).then(result => {
      if (active) setMessages(result.data);
    }).catch(err => {
      if (active) setError(err.message);
    });
    return () => { active = false; };
  }, [token, rides, refresh]);

  async function act(id, version, action) {
    setBusy(true);
    setError("");
    try {
      const result = await outbox(token, `/${id}/${version}/${action}`);
      if (action === "open") {
        const url = new URL(result.url);
        if (url.origin !== origin || url.pathname !== "/save-card" || !url.hash) {
          throw new Error("Unexpected staging destination.");
        }
        window.location.assign(url.href);
      } else {
        setRefresh(value => value + 1);
      }
    } catch (err) {
      setError(err.message);
    } finally {
      setBusy(false);
    }
  }

  const missing = messages && rides.filter(ride =>
    ride.status === "price_pending" && ride.sms_consent_at && !ride.sms_disabled &&
    !ride.square_card_id && Date.parse(ride.quoted_at) + 7 * 86400000 > Date.now() &&
    !messages.some(m => m.ride_id === ride.id && m.quote_version === ride.quote_version));

  return (
    <details className="search-section">
      <summary>Message Outbox — staging only</summary>
      <p>No SMS is sent. Test links open on the hosted staging site; Square is disabled.</p>
      <button className="filter-btn" disabled={busy} onClick={() => setRefresh(value => value + 1)}>Refresh outbox</button>
      {error && <p role="alert" className="error">{error}</p>}
      {missing?.map(ride => (
        <p key={ride.id}>
          Ride #{ride.id} — quote saved; simulation missing.{" "}
          <button className="filter-btn" disabled={busy} onClick={() => act(ride.id, ride.quote_version, "retry")}>Retry simulation</button>
        </p>
      ))}
      {messages?.length === 0 && <p>No simulated messages yet.</p>}
      {messages?.map(m => (
        <p key={m.id}>
          <strong>Ride #{m.ride_id} · {m.message_type} · {m.status}</strong> · ending {m.last_four}
          <br />{m.preview}{" "}
          {m.quote_version && m.status === "simulated" && (
            <button className="filter-btn" disabled={busy} onClick={() => act(m.ride_id, m.quote_version, "open")}>Open Test Link</button>
          )}
        </p>
      ))}
    </details>
  );
}

export function QuotePreview() {
  const { token } = useAuth();
  const [link] = useState(() => window.location.hash.slice(1));
  const [message, setMessage] = useState("Checking staging link...");
  useEffect(() => {
    window.history.replaceState(window.history.state, "", window.location.pathname);
    if (!token || !link || window.location.origin !== origin) {
      setMessage("Open this link from the hosted staging admin outbox.");
      return;
    }
    outbox(token, "/preview", { token: link })
      .then(result => setMessage(`Ride #${result.rideId} — $${result.amount}. Test quote only. Square is disabled.`))
      .catch(err => setMessage(err.message));
  }, [link, token]);
  return <section className="save-card"><div className="save-card-container">
    <h1>Staging Quote Preview</h1><p role="status">{message}</p>
  </div></section>;
}
