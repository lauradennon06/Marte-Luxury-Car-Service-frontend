import assert from "node:assert/strict";
import test from "node:test";
import { newestRequests, ridesByPickup } from "./rideOrder.js";

test("All Rides uses request time, not pickup date, without changing the source", () => {
  const rides = Object.freeze([
    { id: 3, created_at: "2026-12-01T09:00:00Z", pickup_date: "2026-12-31" },
    { id: 1, created_at: "2026-12-02T10:00:00Z", pickup_date: "2026-12-05" },
    { id: 2, created_at: "2026-12-02T10:00:00Z", pickup_date: "2026-12-04" },
  ]);
  assert.deepEqual(newestRequests(rides).map(ride => ride.id), [2, 1, 3]);
});

test("Upcoming starts at the current New York pickup; Past includes earlier pickups today", () => {
  const rides = [
    { id: 1, pickup_date: "2026-12-24", pickup_time: "00:01:00" },
    { id: 2, pickup_date: "2026-12-23", pickup_time: "08:00:00" },
    { id: 3, pickup_date: "2026-12-23", pickup_time: "19:30:00" },
    { id: 4, pickup_date: "2026-12-22", pickup_time: "23:00:00" },
    { id: 5, pickup_date: "2026-12-23T05:00:00Z", pickup_time: "19:00:00" },
    { id: 6, pickup_date: "2026-12-23", pickup_time: "18:59:00" },
  ];
  const { upcoming, past } = ridesByPickup(rides, new Date("2026-12-24T00:00:00Z"));
  assert.deepEqual(upcoming.map(ride => ride.id), [5, 3, 1]);
  assert.deepEqual(past.map(ride => ride.id), [6, 2, 4]);
});
