const api = "https://marte-backend-staging.vercel.app";

export async function sandboxRequest(endpoint, token, body = {}) {
  if (import.meta.env.VITE_API !== api || window.location.origin !== "https://marte-luxury-frontend-staging.vercel.app") {
    throw new Error("Unexpected Sandbox destination.");
  }
  const response = await fetch(`${api}/payments/${endpoint}`, {
    method: "POST", cache: "no-store", redirect: "error", credentials: "omit",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ token, ...body }),
  });
  const result = await response.json();
  return { status: response.status, state: result.state, data: result.data, amount: result.amount };
}

export function validSandboxConfig(square) {
  return square?.environment === "sandbox" &&
    /^sandbox-sq0idb-[\w-]+$/.test(square.applicationId ?? "") &&
    /^[A-Z0-9]+$/.test(square.locationId ?? "");
}

export async function tokenizeForStorage(card, givenName, familyName) {
  const result = await card.tokenize({
    intent: "STORE", customerInitiated: true, sellerKeyedIn: false,
    billingContact: { givenName, familyName },
  });
  if (result.status !== "OK" || !result.token) throw new Error("Card verification failed.");
  return result.token;
}
