import assert from "node:assert/strict";
import test from "node:test";
import { tokenizeForStorage, validSandboxConfig } from "./sandboxCard.js";

test("rejects missing and mixed browser configuration", () => {
  const config = { environment: "sandbox", applicationId: "sandbox-sq0idb-test", locationId: "LOCATION" };
  assert.equal(validSandboxConfig(config), true);
  for (const change of [{ environment: "production" }, { applicationId: "sq0idp-other" }, { locationId: "" }]) {
    assert.equal(validSandboxConfig({ ...config, ...change }), false);
  }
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
