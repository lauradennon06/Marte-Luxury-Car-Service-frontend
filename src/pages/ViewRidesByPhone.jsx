import { useState } from "react";
import CtaPhrase from "../components/CtaPhrase";
import "../styles/ViewRidesByPhone.css";

const API = import.meta.env.VITE_API;

function groupRides(rides) {
  // Compare pickup dates and times in New York, regardless of the viewer's time zone.
  const now = new Date().toLocaleString("sv-SE", { timeZone: "America/New_York" });
  const pickup = (ride) => `${ride.pickup_date.slice(0, 10)} ${ride.pickup_time}`;
  const upcoming = [];
  const past = [];
  for (const ride of rides) {
    if (pickup(ride) >= now) upcoming.push(ride);
    else past.push(ride);
  }
  const groups = [
    { title: "Upcoming", rides: upcoming.sort((a, b) => pickup(a).localeCompare(pickup(b))) },
  ];
  if (past.length) {
    groups.push({ title: "Past", rides: past.sort((a, b) => pickup(b).localeCompare(pickup(a))) });
  }
  return groups;
}

export default function ViewRidesByPhone() {
  const [phoneNumber, setPhoneNumber] = useState("");
  const [rides, setRides] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [searched, setSearched] = useState(false);

  const handleInputChange = (e) => {
    setPhoneNumber(e.target.value);
  };

  const handleSearch = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError(null);
    setSearched(true);

    try {
      const response = await fetch(
        `${API}/rides/phone/${encodeURIComponent(phoneNumber)}`
      );

      if (!response.ok) {
        throw new Error("No rides found for this phone number");
      }

      const data = await response.json();
      setRides(data.data);
    } catch (err) {
      setError(err.message || "Failed to fetch rides");
      setRides([]);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="view-rides-container">
      <p className="view-rides-subtitle">
        <span className="frequent-flyer">Frequent flyer</span> of ours? Just enter
        your booking number to view all your upcoming or previous{" "}
        <span className="rides-ending">
          rides. <span className="cta-arrow" aria-hidden="true" />
        </span>
      </p>
      <div className="view-rides-content">
        <h1>View Your Bookings</h1>

        <form onSubmit={handleSearch} className="phone-search-form">
          <div className="form-group">
            <label htmlFor="phone">Phone Number</label>
            <input
              type="tel"
              id="phone"
              value={phoneNumber}
              onChange={handleInputChange}
              placeholder="(555) 123-4567"
              required
              className="phone-input"
            />
          </div>
          <button type="submit" className="cta-btn" disabled={loading}>
            <span className="cta-arrow" aria-hidden="true" />
            <CtaPhrase>{loading ? "Searching..." : "Search Rides"}</CtaPhrase>
          </button>
        </form>

        {error && <div className="booking-error" role="alert">{error}</div>}

        {searched && !error && rides !== null && (
          <div className="rides-results">
            {groupRides(rides).map((group) => (
              <section key={group.title}>
                <h2>{group.title} ({group.rides.length})</h2>
                <div className="rides-list">
                  {group.rides.map((ride) => (
                    <div key={ride.id} className="ride-card">
                      <div className="ride-header">
                        <span className="ride-status">{ride.status}</span>
                        <span className="ride-date">
                          {new Date(`${ride.pickup_date.slice(0, 10)}T00:00:00`).toLocaleDateString()}
                        </span>
                      </div>
                      <div className="ride-details">
                        <p>
                          <strong>From:</strong> {ride.pickup_location}
                        </p>
                        <p>
                          <strong>To:</strong> {ride.dropoff_location}
                        </p>
                        <p>
                          <strong>Time:</strong> {ride.pickup_time}
                        </p>
                        <p>
                          <strong>Vehicle:</strong> {ride.vehicle_type}
                        </p>
                        <p>
                          <strong>Passengers:</strong> {ride.num_passengers}
                        </p>
                      </div>
                    </div>
                  ))}
                  {rides.length === 0 && (
                    <p className="no-rides">No rides found for this phone number.</p>
                  )}
                </div>
              </section>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
