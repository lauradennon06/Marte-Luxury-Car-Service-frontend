import { useState } from "react";
import { ridesByPickup } from "../rideOrder";
import { vehicleOptions } from "../vehicleOptions";
import { formatHourlyDuration } from "../hourlyDuration";
import CtaPhrase from "../components/CtaPhrase";
import "../styles/ViewRidesByPhone.css";

const API = import.meta.env.VITE_API;

function formatPickupTime(time) {
  const [hours, minutes] = time.split(":");
  const hour = Number(hours);
  return `${hour % 12 || 12}:${minutes} ${hour < 12 ? "AM" : "PM"}`;
}

function groupRides(rides) {
  const { upcoming, past } = ridesByPickup(rides);
  const groups = [{ title: "Upcoming", rides: upcoming }];
  if (past.length) {
    groups.push({ title: "Past", rides: past });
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
      <div className="view-rides-content">
        <h1>Frequent flyer of ours?</h1>
        <p className="view-rides-subtitle">
          Enter the phone number you used when booking to view your past and
          upcoming rides.
        </p>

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
                        <div className="ride-pickup">
                          <span className="ride-date">
                            {new Date(`${ride.pickup_date.slice(0, 10)}T00:00:00`).toLocaleDateString("en-US", {
                              month: "short", day: "numeric", year: "numeric",
                            })}
                          </span>
                          <span className="ride-time">{formatPickupTime(ride.pickup_time)}</span>
                        </div>
                        <span className="ride-status">{ride.status?.replaceAll("_", " ")}</span>
                      </div>
                      <div className="ride-details">
                        <p>
                          <strong>From:</strong> {ride.pickup_location}
                        </p>
                        <p>
                          <strong>{ride.hourly_duration ? "Hourly Chauffeur:" : "To:"}</strong>{" "}
                          {ride.hourly_duration ? formatHourlyDuration(ride.hourly_duration) : ride.dropoff_location}
                        </p>
                        {(!ride.hourly_duration || ride.vehicle_type) && <p>
                          <strong>Vehicle:</strong> {vehicleOptions[ride.vehicle_type] || ride.vehicle_type}
                        </p>}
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
