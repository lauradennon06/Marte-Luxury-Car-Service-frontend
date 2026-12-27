import { useEffect, useState } from "react";
import { useAuth } from "../auth/AuthContext";
import SaveCard from "./SaveCard";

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

export default function MessageOutbox({ token, rides, onReconcile }) {
  const [messages, setMessages] = useState(null);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const [refresh, setRefresh] = useState(0);
  const [sandbox, setSandbox] = useState(false);
  const [pending, setPending] = useState([]);
  useEffect(() => {
    let active = true;
    setMessages(null);
    setError("");
    outbox(token).then(result => {
      if (active) {
        setMessages(result.data);
        setSandbox(result.sandboxCards === true);
        setPending(result.pending ?? []);
      }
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
      if (action === "open" || action === "customer-link") {
        const url = new URL(result.url);
        if (url.origin !== origin || url.pathname !== "/save-card" || url.search || !url.hash ||
            (action === "customer-link") !== url.hash.startsWith("#customer=")) {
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

  async function reconcile(op, closeBeforeCard) {
    if (closeBeforeCard && !window.confirm("Close this interrupted attempt before card storage? The customer must submit again.")) return;
    setBusy(true);
    setError("");
    try {
      await outbox(token, `/acceptance/${op.id}/reconcile`, { closeBeforeCard });
      onReconcile();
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
      <p>No SMS is sent. {sandbox ? "Sandbox cards only. No charges." : "Square is disabled."}</p>
      <button className="filter-btn" disabled={busy} onClick={() => setRefresh(value => value + 1)}>Refresh outbox</button>
      {error && <p role="alert" className="error">{error}</p>}
      {pending.map(op => {
        const preCard = ["reserved", "customer_pending", "customer_ready"].includes(op.state) ||
          (op.state === "reconciliation_required" && op.needs_customer);
        return <p key={op.id}>Ride #{op.ride_id} · Acceptance processing: {op.state}{" "}
          {sandbox && <button className="filter-btn" disabled={busy} onClick={() => reconcile(op, preCard)}>
            {preCard ? "Close interrupted pre-card attempt" : "Reconcile Sandbox card"}
          </button>}
        </p>;
      })}
      {missing?.map(ride => (
        <p key={ride.id}>
          Ride #{ride.id} — quote saved; simulation missing.{" "}
          <button className="filter-btn" disabled={busy} onClick={() => act(ride.id, ride.quote_version, "retry")}>Retry simulation</button>
        </p>
      ))}
      {messages?.length === 0 && <p>No simulated messages yet.</p>}
      {messages?.map(m => (
        <p key={m.id}>
          <strong>Ride #{m.ride_id} · {m.message_type} · {m.status}</strong> · {m.last_four ? `ending ${m.last_four}` : "admin"}
          <br />{m.preview}{" "}
          {m.quote_version && m.status === "simulated" && (
            <button className="filter-btn" disabled={busy} onClick={() => act(m.ride_id, m.quote_version, "open")}>Open Test Link</button>
          )}
          {sandbox && m.message_type === "quote" && rides.some(r => r.id === m.ride_id &&
            r.quote_version === m.quote_version && r.status === "price_pending" && r.paid_status === "unpaid" &&
            !r.square_card_id && Date.parse(r.quoted_at) + 7 * 86400000 > Date.now()) &&
            !pending.some(op => op.ride_id === m.ride_id) && (
              <button className="filter-btn" disabled={busy} onClick={() => act(m.ride_id, m.quote_version, "customer-link")}>
                Open Sandbox Customer Link
              </button>
          )}
        </p>
      ))}
    </details>
  );
}

export function QuotePreview() {
  const { token } = useAuth();
  const [link] = useState(() => window.location.hash.slice(1));
  const customer = link.startsWith("customer=") && window.location.origin === origin;
  const [message, setMessage] = useState("Checking staging link...");
  useEffect(() => {
    window.history.replaceState(window.history.state, "", window.location.pathname);
    if (customer) return;
    if (!token || !link || window.location.origin !== origin) {
      setMessage("Refreshing clears this session. Reopen your original customer link to check the result. If it expired or you no longer have it, contact us before resubmitting. Administrators can reopen a preview from the staging outbox.");
      return;
    }
    outbox(token, "/preview", { token: link })
      .then(result => setMessage(`Ride #${result.rideId} — $${result.amount}. Test quote only. This preview cannot store a card.`))
      .catch(err => setMessage(err.message));
  }, [link, token, customer]);
  if (customer) return <SaveCard customerToken={link.slice("customer=".length)} />;
  return <section className="save-card"><div className="save-card-container">
    <h1>Staging Quote Preview</h1><p role="status">{message}</p>
  </div></section>;
}
