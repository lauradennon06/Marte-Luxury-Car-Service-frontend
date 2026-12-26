export function newestRequests(rides) {
  return rides.toSorted((a, b) =>
    Date.parse(b.created_at) - Date.parse(a.created_at) || b.id - a.id
  );
}

export function newYorkTime(now = new Date()) {
  return now.toLocaleString("sv-SE", { timeZone: "America/New_York" });
}

export function ridesByPickup(rides, now = new Date()) {
  const current = newYorkTime(now);
  const pickup = (ride) => `${ride.pickup_date.slice(0, 10)} ${ride.pickup_time}`;
  const upcoming = [];
  const past = [];
  for (const ride of rides) {
    if (pickup(ride) >= current) upcoming.push(ride);
    else past.push(ride);
  }
  upcoming.sort((a, b) => pickup(a).localeCompare(pickup(b)));
  past.sort((a, b) => pickup(b).localeCompare(pickup(a)));
  return { upcoming, past };
}
