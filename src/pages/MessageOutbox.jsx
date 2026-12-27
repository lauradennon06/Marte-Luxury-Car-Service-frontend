import { useEffect, useState } from "react";
import { useAuth } from "../auth/AuthContext";
import SaveCard from "./SaveCard";
import { adminCardEndpoint, cardEnvironment, cardLink, stagingOrigin } from "../cardAcceptance";

const environment = cardEnvironment(window.location.origin, import.meta.env);
const staging = environment === "sandbox";

// Consume the fragment before BrowserRouter can retain it in navigation state.
function takeLink() {
  if (window.location.pathname !== "/save-card") return null;
  const { hash, search } = window.location;
  window.history.replaceState(window.history.state, "", "/save-card");
  if (search || (!staging && !document.getElementById("production-card-policy"))) return null;
  return cardLink(environment, hash);
}
const link = takeLink();

async function adminRequest(token, { path = "", operationId, body } = {}) {
  if (!staging && path) throw new Error("Outbox unavailable.");
  const endpoint = adminCardEndpoint(environment, import.meta.env.VITE_API, operationId);
  const response = await fetch(endpoint + path, {
    method: path || body ? "POST" : "GET",
    headers: { Authorization: `Bearer ${token}`, "Content-Type": "application/json" },
    body: JSON.stringify(body),
    cache: "no-store",
    redirect: "error",
  });
  if (!response.ok) {
    const problem = response.headers.get("content-type")?.includes("application/json")
      ? await response.json() : null;
    throw new Error(problem?.error || (staging ? "Outbox unavailable. Check your staging admin session." : "Unable to check card acceptance. Check your admin session."));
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
    setPending([]);
    adminRequest(token).then(result => {
      if (active) {
        if (staging) {
          setMessages(result.data);
          setSandbox(result.sandboxCards === true);
        }
        setPending(result.pending ?? []);
      }
    }).catch(err => {
      if (active) setError(err.message);
    });
    return () => { active = false; };
  }, [token, rides, refresh]);

  async function act(id, version, action) {
    if (!staging) return;
    setBusy(true);
    setError("");
    try {
      const result = await adminRequest(token, { path: `/${id}/${version}/${action}` });
      if (action === "open" || action === "customer-link") {
        const url = new URL(result.url);
        if (url.origin !== stagingOrigin || url.pathname !== "/save-card" || url.search || !url.hash ||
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
      await adminRequest(token, { operationId: op.id, body: { closeBeforeCard } });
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
      <summary>{staging ? "Message Outbox — staging only" : "Pending card acceptance"}</summary>
      {staging && <p>No SMS is sent. {sandbox ? "Sandbox cards only. No charges." : "Square is disabled."}</p>}
      <button className="filter-btn" disabled={busy} onClick={() => setRefresh(value => value + 1)}>{staging ? "Refresh outbox" : "Refresh pending attempts"}</button>
      {error && <p role="alert" className="error">{error}</p>}
      {pending.map(op => {
        const preCard = ["reserved", "customer_pending", "customer_ready"].includes(op.state) ||
          (op.state === "reconciliation_required" && op.needs_customer);
        return <p key={op.id}>Ride #{op.ride_id} · Acceptance processing: {op.state}{" "}
          {(sandbox || !staging) && <button className="filter-btn" disabled={busy} onClick={() => reconcile(op, preCard)}>
            {preCard ? "Close interrupted pre-card attempt" : staging ? "Reconcile Sandbox card" : "Reconcile card"}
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

export function CardPage() {
  if (link?.customerToken) return <SaveCard customerToken={link.customerToken} environment={environment} />;
  if (staging) return <QuotePreview />;
  return <section className="save-card"><div className="save-card-container">
    <h1>Save Your Card</h1>
    <p role="status">Reopen your original customer link to check your quote or result. If it expired or you no longer have it, contact us before resubmitting.</p>
  </div></section>;
}

function QuotePreview() {
  const { token } = useAuth();
  const [message, setMessage] = useState("Checking staging link...");
  useEffect(() => {
    if (!token || !link?.preview) {
      setMessage("Refreshing clears this session. Reopen your original customer link to check the result. If it expired or you no longer have it, contact us before resubmitting. Administrators can reopen a preview from the staging outbox.");
      return;
    }
    adminRequest(token, { path: "/preview", body: { token: link.preview } })
      .then(result => setMessage(`Ride #${result.rideId} — $${result.amount}. Test quote only. This preview cannot store a card.`))
      .catch(err => setMessage(err.message));
  }, [token]);
  return <section className="save-card"><div className="save-card-container">
    <h1>Staging Quote Preview</h1><p role="status">{message}</p>
  </div></section>;
}
