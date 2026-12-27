// Keep the same ID after an uncertain response, but not across new bookings.
export function rideSubmission(body, previous) {
  const payload = JSON.stringify(body);
  if (previous?.payload === payload) return previous;
  return { payload, body: JSON.stringify({ ...body, submission_id: crypto.randomUUID() }) };
}
