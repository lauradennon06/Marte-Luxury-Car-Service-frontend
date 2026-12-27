import assert from "node:assert/strict";
import test from "node:test";
import {
  adminCardEndpoint, adminCardsEnabled, cardEnvironment, cardLink, cardRequest,
  stagingOrigin, tokenizeForStorage, validSquareConfig,
} from "./cardAcceptance.js";

const origin = "https://site.example";
const production = { VITE_PRODUCTION_ORIGIN: origin, VITE_API: "https://api.example" };
const staging = { VITE_API: "https://marte-backend-staging.vercel.app" };

test("only allows exact paired staging or explicitly configured distinct production origins", () => {
  assert.equal(cardEnvironment(stagingOrigin, staging), "sandbox");
  assert.equal(cardEnvironment(origin, production), "production");
  assert.equal(cardEnvironment("https://preview.example", production), null);
  assert.equal(cardEnvironment(origin, { VITE_API: production.VITE_API }), null);
  assert.equal(cardEnvironment(stagingOrigin, { ...production, VITE_PRODUCTION_ORIGIN: stagingOrigin }), null);
  for (const api of [undefined, staging.VITE_API, stagingOrigin, origin, "http://api.example",
    "https://api.example/", "https://user@api.example", "https://api.example?q", "https://*.example"]) {
    assert.equal(cardEnvironment(origin, { ...production, VITE_API: api }), null);
  }
});

test("only staging accepts a bare administrator preview; customer links use one fragment", () => {
  assert.deepEqual(cardLink("sandbox", "#a.b.c"), { preview: "a.b.c" });
  for (const hash of ["", "#a.b.c", "#customer=", "#customer=a&x=2", "#customer=a/b"]) {
    assert.equal(cardLink("production", hash), null);
  }
  for (const mode of ["sandbox", "production"]) {
    assert.deepEqual(cardLink(mode, "#customer=a.b-c_d"), { customerToken: "a.b-c_d" });
  }
});

test("rejects missing and mixed Square configuration in both directions", () => {
  for (const [environment, applicationId, other] of [
    ["sandbox", "sandbox-sq0idb-test", "sq0idp-test"],
    ["production", "sq0idp-test", "sandbox-sq0idb-test"],
  ]) {
    const config = { environment, applicationId, locationId: "LOCATION" };
    assert.equal(validSquareConfig(config, environment), true);
    assert.equal(validSquareConfig({ ...config, applicationId: other }, environment), false);
    assert.equal(validSquareConfig({ ...config, locationId: "" }, environment), false);
    assert.equal(validSquareConfig(config, environment === "sandbox" ? "production" : "sandbox"), false);
  }
});

test("customer calls POST only the token and approved storage fields, never admin credentials", async t => {
  const request = t.mock.method(globalThis, "fetch", async () => ({
    status: 200, json: async () => ({ state: "completed", amount: "125.00" }),
  }));
  const approvals = { sourceId: "fixture", consent: true, quoteAccepted: true };
  for (const [site, env, version] of [[origin, production, "production-v1"], [stagingOrigin, staging, "sandbox-v1"]]) {
    for (const endpoint of ["card-session", "save-card", "card-result"]) {
      const result = await cardRequest(endpoint, "link", approvals, site, env);
      assert.equal(result.state, "completed");
      const [url, options] = request.mock.calls.at(-1).arguments;
      assert.equal(url, `${env.VITE_API}/payments/${endpoint}`);
      assert.equal(options.method, "POST");
      assert.equal(options.cache, "no-store");
      assert.equal(options.redirect, "error");
      assert.equal(options.credentials, "omit");
      assert.deepEqual(JSON.parse(options.body), endpoint === "save-card"
        ? { token: "link", ...approvals, authorizationVersion: version } : { token: "link" });
    }
  }
  await assert.rejects(cardRequest("card-session", "link", {}, origin, staging));
  for (const key of ["quoteAccepted", "consent", "sourceId"]) {
    await assert.rejects(cardRequest("save-card", "link", { ...approvals, [key]: false }, origin, production));
  }
  assert.equal(request.mock.callCount(), 6);
});

test("production reconciles only pending acceptance and never enables the staging outbox", () => {
  assert.equal(adminCardsEnabled("production", { stagingOutbox: true }), false);
  assert.equal(adminCardsEnabled("sandbox", { productionCards: true }), false);
  assert.equal(adminCardsEnabled("production", { productionCards: true }), true);
  assert.equal(adminCardEndpoint("production", production.VITE_API), `${production.VITE_API}/payments/acceptance`);
  assert.equal(adminCardEndpoint("production", production.VITE_API, 42), `${production.VITE_API}/payments/acceptance/42/reconcile`);
  assert.equal(adminCardEndpoint("sandbox", staging.VITE_API, 42), `${staging.VITE_API}/staging/outbox/acceptance/42/reconcile`);
});

test("uses buyer-initiated STORE verification without a charge or separate verification request", async () => {
  const card = { async tokenize(details) {
    assert.deepEqual(details, { intent: "STORE", customerInitiated: true, sellerKeyedIn: false,
      billingContact: { givenName: "Test", familyName: "Rider" } });
    return { status: "OK", token: "fixture" };
  } };
  assert.equal(await tokenizeForStorage(card, "Test", "Rider"), "fixture");
});

test("does not expose Square tokenization errors or accept a missing source", async () => {
  for (const result of [{ status: "OK" }, { status: "ERROR", errors: [{ message: "private" }] }]) {
    await assert.rejects(tokenizeForStorage({ tokenize: async () => result }, "Test", "Rider"),
      { message: "Card verification failed." });
  }
});
