import test from "node:test";
import assert from "node:assert/strict";
import { rideSubmission } from "./rideSubmission.js";

test("only retries of the same booking reuse a submission ID", () => {
  const ride = { pickup_time: "10:00", phone_number: "2025550101" };
  const first = rideSubmission(ride);
  const id = submission => JSON.parse(submission.body).submission_id;
  assert.equal(id(rideSubmission({ ...ride }, first)), id(first));
  assert.notEqual(id(rideSubmission({ ...ride, pickup_time: "11:00" }, first)), id(first));
  assert.notEqual(id(rideSubmission(ride)), id(first));
});
