export const stagingOrigin = "https://marte-luxury-frontend-staging.vercel.app";
const stagingApi = "https://marte-backend-staging.vercel.app";

function productionHost(value) {
  try {
    const url = new URL(value);
    return url.protocol === "https:" && url.origin === value &&
      /^[a-z0-9-]+(?:\.[a-z0-9-]+)*$/.test(url.hostname) &&
      ![stagingOrigin, stagingApi].some(origin => new URL(origin).hostname === url.hostname);
  } catch {
    return false;
  }
}

export function cardEnvironment(origin, { VITE_API: api, VITE_PRODUCTION_ORIGIN: production }) {
  if (origin === stagingOrigin && api === stagingApi) return "sandbox";
  if (origin === production && productionHost(production) && productionHost(api) && production !== api) {
    return "production";
  }
  return null;
}

export function cardLink(environment, hash) {
  if (!environment) return null;
  const customer = /^#customer=([\w.-]+)$/.exec(hash);
  if (customer) return { customerToken: customer[1] };
  if (environment === "sandbox" && hash.length > 1 && !hash.startsWith("#customer=")) {
    return { preview: hash.slice(1) };
  }
  return null;
}

export function adminCardsEnabled(environment, rides) {
  return (environment === "sandbox" && rides.stagingOutbox === true) ||
    (environment === "production" && rides.productionCards === true);
}

export function adminCardEndpoint(environment, api, operationId) {
  if (!["production", "sandbox"].includes(environment)) throw new Error("Card administration unavailable.");
  const staging = environment === "sandbox";
  const base = api + (staging ? "/staging/outbox" : "/payments/acceptance");
  if (operationId === undefined) return base;
  return `${base}${staging ? "/acceptance" : ""}/${encodeURIComponent(operationId)}/reconcile`;
}

export async function cardRequest(endpoint, token, body, origin = window.location.origin, env = import.meta.env) {
  const environment = cardEnvironment(origin, env);
  if (!environment || !token || !["card-session", "save-card", "card-result"].includes(endpoint)) {
    throw new Error("Unavailable card session.");
  }
  const payload = { token };
  if (endpoint === "save-card") {
    if (!body?.sourceId || body.consent !== true || body.quoteAccepted !== true) {
      throw new Error("Card and both approvals required.");
    }
    Object.assign(payload, {
      sourceId: body.sourceId, consent: true, quoteAccepted: true, authorizationVersion: `${environment}-v1`,
    });
  }
  const api = env.VITE_API;
  const response = await fetch(`${api}/payments/${endpoint}`, {
    method: "POST", cache: "no-store", redirect: "error", credentials: "omit",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(payload),
  });
  const result = await response.json();
  return { status: response.status, state: result.state, data: result.data, amount: result.amount };
}

export function validSquareConfig(square, environment) {
  if (square?.environment !== environment || typeof square?.applicationId !== "string" ||
      typeof square.locationId !== "string" || !/^[A-Z0-9]+$/.test(square.locationId)) return false;
  return environment === "sandbox" ? /^sandbox-sq0idb-[\w-]+$/.test(square.applicationId)
    : environment === "production" && /^sq0idp-[\w-]+$/.test(square.applicationId);
}

export async function tokenizeForStorage(card, givenName, familyName) {
  const result = await card.tokenize({
    intent: "STORE", customerInitiated: true, sellerKeyedIn: false,
    billingContact: { givenName, familyName },
  });
  if (result.status !== "OK" || !result.token) throw new Error("Card verification failed.");
  return result.token;
}
