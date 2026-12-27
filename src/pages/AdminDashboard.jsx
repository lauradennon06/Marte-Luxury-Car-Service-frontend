import { useEffect, useRef, useState, Fragment } from "react";
import { rideSubmission } from "../rideSubmission";
import { useAuth } from "../auth/AuthContext";
import { Navigate } from "react-router";
import { newestRequests, ridesByPickup } from "../rideOrder";
import { vehicleOptions } from "../vehicleOptions";
import { rideServiceTypes } from "../rideServiceTypes";
import { formatHourlyDuration } from "../hourlyDuration";
import CtaPhrase from "../components/CtaPhrase";
import HourlyDurationField from "../components/HourlyDurationField";
import "../styles/AdminDashboard.css";
import DayBeforeConfirmation from "./DayBeforeConfirmation";
import RideReviewRequest from "./RideReviewRequest";
import MessageOutbox from "./MessageOutbox";
import { adminCardsEnabled, cardEnvironment } from "../cardAcceptance";

const API = import.meta.env.VITE_API;
const environment = cardEnvironment(window.location.origin, import.meta.env);

function SquareCustomer({ id }) {
  const [feedback, setFeedback] = useState("");
  async function copy() {
    try {
      await navigator.clipboard.writeText(id);
      setFeedback("Copied.");
    } catch {
      setFeedback("Could not copy. Select the customer ID and copy it manually.");
    }
  }

  return (
    <div className="detail-item full-width">
      <label>Square Customer ID:</label>
      <span style={{ overflowWrap: "anywhere" }}>{id}</span>
      <div>
        <button type="button" className="view-btn" onClick={copy}>Copy customer ID</button>
        {" "}<span role="status">{feedback}</span>
      </div>
    </div>
  );
}

function quoteMessage(result) {
  if (result.warning) return result.warning;
  if (result.delivery === "simulated") return "Quote saved. Message simulated in the outbox; no SMS sent.";
  if (result.delivery === "accepted") return "Quote saved. Twilio accepted the message; delivery is not confirmed.";
  return "Quote unchanged. No duplicate message created.";
}

const emptySchedule = {
  first_name: "", last_name: "", phone_number: "", pickup_location: "",
  dropoff_location: "", pickup_date: "", pickup_time: "", num_passengers: 1,
  service: "point-to-point", hourly_duration: "",
  vehicle_type: "", special_requests: "", flight_information: "",
  luggage_count: 0, invoice_delivery: "", invoice_email: "",
  total_cost: "", sms_consent: false, sms_disabled: false,
};

export default function AdminDashboard() {
  const { user, token, logout } = useAuth();
  const [rides, setRides] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [filter, setFilter] = useState("all");
  const [showScheduleForm, setShowScheduleForm] = useState(false);
  const [showSearchForm, setShowSearchForm] = useState(false);
  const [searchType, setSearchType] = useState("phone");
  const [searchValue, setSearchValue] = useState("");
  const [searchResults, setSearchResults] = useState(null);
  const [scheduleFormData, setScheduleFormData] = useState(emptySchedule);
  const [scheduleError, setScheduleError] = useState(null);
  const [scheduleLoading, setScheduleLoading] = useState(false);
  const submission = useRef(null);
  const [expandedRideId, setExpandedRideId] = useState(null);
  const [actionLoading, setActionLoading] = useState(null);
  const [editingRideId, setEditingRideId] = useState(null);
  const [priceRideId, setPriceRideId] = useState(null);
  const [priceQuoteAmount, setPriceQuoteAmount] = useState("");
  const [showAcceptance, setShowAcceptance] = useState(false);
  const stagingOutbox = showAcceptance && environment === "sandbox";
  const [revision, setRevision] = useState(0);
  const [quoteNotice, setQuoteNotice] = useState("");
  const hourlySchedule = scheduleFormData.service === "hourly";

  useEffect(() => {
    if (!token || user?.role !== "admin") return;
    let active = true;

    const fetchRides = async () => {
      try {
        setLoading(true);
        const response = await fetch(`${API}/rides`, {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        });

        if (!active) return;
        if (response.status === 401 || response.status === 403) {
          logout();
          return;
        }
        if (!response.ok) {
          throw new Error("Failed to fetch rides");
        }

        const data = await response.json();
        if (!active) return;
        setRides(data.data || []);
        setShowAcceptance(adminCardsEnabled(environment, data));
      } catch (err) {
        if (active) setError(err.message);
      } finally {
        if (active) setLoading(false);
      }
    };

    fetchRides();
    return () => { active = false; };
  }, [token, user, logout, revision]);

  const formatDate = (dateString) => {
    return new Date(`${dateString.slice(0, 10)}T00:00:00`).toLocaleDateString("en-US", {
      year: "numeric",
      month: "short",
      day: "numeric",
    });
  };

  const formatTime = (timeString) => {
    if (!timeString) return "-";
    const [hours, minutes] = timeString.split(":");
    return new Date(0, 0, 0, hours, minutes).toLocaleTimeString("en-US", {
      hour: "numeric",
      minute: "2-digit",
      hour12: true,
    });
  };

  const filteredRides = filter === "all" ? newestRequests(rides) : ridesByPickup(rides)[filter];

  const handleRideStatus = async (rideId, status) => {
    const completing = status === "completed";
    if (!window.confirm(completing
      ? `Mark ride #${rideId} as completed? No card will be charged. Create the invoice manually in Square.`
      : "Confirm this ride?")) {
      return;
    }

    setActionLoading(rideId);
    setError(null);
    try {
      const response = await fetch(`${API}/rides/${rideId}/status`, {
        method: "PATCH",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ status }),
      });

      if (!response.ok) {
        throw new Error(completing
          ? "Could not complete this ride. Refresh and check its status and pickup time."
          : "Failed to confirm ride");
      }

      const updatedRide = await response.json();
      setRides(
        rides.map((ride) => (ride.id === rideId ? updatedRide.data : ride)),
      );
      setSearchResults((results) =>
        results?.map((ride) => ride.id === rideId ? updatedRide.data : ride) ?? null,
      );
      if (!completing) setExpandedRideId(null);
    } catch (err) {
      setError(err.message);
    } finally {
      setActionLoading(null);
    }
  };

  const handleCancelRide = async ({ id: rideId, sms_disabled }) => {
    if (!window.confirm(sms_disabled ? "Cancel this ride without texting the customer?" : "Cancel this ride? The customer will be notified.")) {
      return;
    }

    setActionLoading(rideId);
    try {
      const response = await fetch(`${API}/rides/${rideId}/status`, {
        method: "PATCH",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ status: "cancelled" }),
      });

      if (!response.ok) {
        throw new Error("Failed to cancel ride");
      }

      const updatedRide = await response.json();
      setRides(
        rides.map((ride) => (ride.id === rideId ? updatedRide.data : ride)),
      );
      setExpandedRideId(null);
    } catch (err) {
      setError(err.message);
    } finally {
      setActionLoading(null);
    }
  };

  const handleSendPrice = async (ride) => {
    if (!/^\d{1,8}(\.\d{1,2})?$/.test(priceQuoteAmount) || Number(priceQuoteAmount) <= 0) {
      setError("Please enter a valid price amount");
      return;
    }

    setActionLoading(ride.id);
    setQuoteNotice("");
    try {
      const response = await fetch(`${API}/rides/${ride.id}/send-price`, {
        method: "PATCH",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ total_cost: priceQuoteAmount, quote_version: ride.quote_version }),
      });

      if (!response.ok) {
        const problem = await response.json();
        throw new Error(problem.error || "Failed to send price quote");
      }

      const result = await response.json();
      setQuoteNotice(quoteMessage(result));
      setPriceRideId(null);
      setPriceQuoteAmount("");
      setError(null);
    } catch (err) {
      setError(err.message);
    } finally {
      setSearchResults(null);
      setRevision(value => value + 1);
      setActionLoading(null);
    }
  };

  const handleSearch = (e) => {
    e.preventDefault();
    if (!searchValue.trim()) {
      setSearchResults(null);
      return;
    }

    let results = [];

    if (searchType === "phone") {
      results = rides.filter((ride) =>
        ride.phone_number.includes(searchValue.trim()),
      );
    } else if (searchType === "lastName") {
      results = rides.filter((ride) =>
        ride.last_name.toLowerCase().includes(searchValue.toLowerCase()),
      );
    } else if (searchType === "date") {
      results = rides.filter(
        (ride) => formatDate(ride.pickup_date) === searchValue,
      );
    }

    setSearchResults(results);
  };

  const handleScheduleChange = (e) => {
    const { name, value, type, checked } = e.target;
    setScheduleFormData((prev) => ({
      ...prev,
      [name]: type === "checkbox" ? checked : value,
      ...(name === "sms_disabled" && checked && prev.invoice_delivery === "text"
        ? { invoice_delivery: "" } : {}),
    }));
  };

  const handleScheduleSubmit = async (e) => {
    e.preventDefault();
    if (scheduleLoading) return;
    setScheduleLoading(true);
    setScheduleError(null);

    try {
      const method = editingRideId ? "PATCH" : "POST";
      const url = editingRideId
        ? `${API}/rides/${editingRideId}`
        : `${API}/rides/schedule`;
      const { service, hourly_duration, dropoff_location, luggage_count, flight_information, ...details } = scheduleFormData;
      const trip = service === "hourly"
        ? { hourly_duration }
        : {
            dropoff_location,
            luggage_count: luggage_count === "" ? undefined : Number(luggage_count),
            flight_information,
          };

      const body = {
        ...details,
        ...trip,
        service_type: editingRideId ? undefined : service,
        vehicle_type: scheduleFormData.vehicle_type || undefined,
        invoice_delivery: scheduleFormData.invoice_delivery || undefined,
        invoice_email: scheduleFormData.invoice_delivery === "email"
          ? scheduleFormData.invoice_email.trim() : undefined,
      };
      if (!editingRideId) submission.current = rideSubmission(body, submission.current);
      const response = await fetch(url, {
        method,
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: editingRideId ? JSON.stringify(body) : submission.current.body,
      });

      const result = await response.json();
      if (!response.ok) {
        throw new Error(
          result.error || (editingRideId ? "Failed to update ride" : "Failed to schedule ride"),
        );
      }

      const updatedRide = result.data;
      setError(null);
      setQuoteNotice(result.quoteSaved ? quoteMessage(result) : "");

      if (editingRideId) {
        // Update existing ride in state
        setSearchResults(results => results?.map(ride =>
          ride.id === editingRideId ? updatedRide : ride
        ) ?? null);
        setRides(
          rides.map((ride) => (ride.id === editingRideId ? updatedRide : ride)),
        );
        setEditingRideId(null);
      } else {
        submission.current = null;
        setRides(current => [updatedRide, ...current.filter(ride => ride.id !== updatedRide.id)]);
      }

      setShowScheduleForm(false);
      setScheduleFormData(emptySchedule);
    } catch (err) {
      setScheduleError(err.message);
    } finally {
      setScheduleLoading(false);
    }
  };

  if (!user) return <Navigate to="/login" replace />;
  if (user.role !== "admin") return <Navigate to="/" replace />;

  return (
    <div className="admin-dashboard">
      <div className="admin-container">
        <div className="admin-header">
          <h1>Admin Dashboard</h1>
          <div className="admin-header-buttons">
            <button
              className="cta-btn"
              aria-expanded={showSearchForm}
              onClick={() => setShowSearchForm(!showSearchForm)}
            >
              <CtaPhrase>{showSearchForm ? "Hide Search" : "Search Rides"}</CtaPhrase>
            </button>
            <button
              className="cta-btn"
              onClick={() => {
                setEditingRideId(null);
                setScheduleError(null);
                submission.current = null;
                setScheduleFormData(emptySchedule);
                setShowScheduleForm(true);
              }}
            >
              <span className="cta-arrow" aria-hidden="true" />
              <CtaPhrase>Schedule Ride</CtaPhrase>
            </button>
          </div>
        </div>

        {showSearchForm && (
          <div className="search-form-section">
            <h3>Search Rides</h3>
            <form onSubmit={handleSearch} className="search-form">
              <div className="search-form-group">
                <label htmlFor="searchType">Search By:</label>
                <select
                  id="searchType"
                  value={searchType}
                  onChange={(e) => {
                    setSearchType(e.target.value);
                    setSearchValue("");
                    setSearchResults(null);
                  }}
                >
                  <option value="phone">Phone Number</option>
                  <option value="lastName">Last Name</option>
                  <option value="date">Ride Date</option>
                </select>
              </div>
              <div className="search-form-group">
                <label htmlFor="searchValue">
                  {searchType === "phone"
                    ? "Phone Number"
                    : searchType === "lastName"
                      ? "Name"
                      : "Date (MM/DD/YYYY)"}
                </label>
                <input
                  id="searchValue"
                  type={searchType === "date" ? "date" : "text"}
                  value={searchValue}
                  onChange={(e) => setSearchValue(e.target.value)}
                  placeholder={
                    searchType === "phone"
                      ? "(555) 123-4567"
                      : searchType === "lastName"
                        ? "Smith"
                        : "MM/DD/YYYY"
                  }
                />
              </div>
              <button type="submit" className="search-btn">
                Search
              </button>
            </form>

            {searchResults !== null && (
              <div className="search-results">
                {searchResults.length === 0 ? (
                  <p>No rides found matching your search.</p>
                ) : (
                  <p>{searchResults.length} ride(s) found</p>
                )}
              </div>
            )}
          </div>
        )}

        <div className="filter-section">
          <h2>{searchResults !== null ? "Search Results" : "All Rides"}</h2>
          {searchResults === null && (
            <div className="filter-buttons">
              <button
                className={`filter-btn ${filter === "all" ? "active" : ""}`}
                aria-pressed={filter === "all"}
                onClick={() => setFilter("all")}
              >
                All Rides
              </button>
              <button
                className={`filter-btn ${filter === "upcoming" ? "active" : ""}`}
                aria-pressed={filter === "upcoming"}
                onClick={() => setFilter("upcoming")}
              >
                Upcoming
              </button>
              <button
                className={`filter-btn ${filter === "past" ? "active" : ""}`}
                aria-pressed={filter === "past"}
                onClick={() => setFilter("past")}
              >
                Past
              </button>
            </div>
          )}
        </div>

        {loading && <div className="loading">Loading rides...</div>}
        {error && <div className="error">{error}</div>}
        {quoteNotice && <p role="status">{quoteNotice}</p>}
        {showAcceptance && <MessageOutbox token={token} rides={rides} onReconcile={() => setRevision(value => value + 1)} />}

        {!loading &&
          (searchResults !== null
            ? searchResults.length === 0
            : filteredRides.length === 0) && (
            <div className="no-rides">No rides found</div>
          )}

        {!loading &&
          (searchResults !== null
            ? searchResults.length > 0
            : filteredRides.length > 0) && (
            <div className="rides-table-wrapper">
              <table className="rides-table">
                <thead>
                  <tr>
                    <th>Ride / Client Name</th>
                    <th>Phone</th>
                    <th>Pickup Location</th>
                    <th>Drop-off / Hourly</th>
                    <th>Date</th>
                    <th>Pickup Time</th>
                    <th>Status</th>
                    <th>Action</th>
                  </tr>
                </thead>
                <tbody>
                  {(searchResults !== null ? searchResults : filteredRides).map(
                    (ride) => (
                      <Fragment key={ride.id}>
                        <tr className="ride-row">
                          <td>
                            <button
                              className="expand-btn"
                              aria-label={`Ride #${ride.id} details`}
                              aria-expanded={expandedRideId === ride.id}
                              onClick={() =>
                                setExpandedRideId(
                                  expandedRideId === ride.id ? null : ride.id,
                                )
                              }
                            >
                              {expandedRideId === ride.id ? "▼" : "▶"}
                            </button>
                            Ride #{ride.id} — {ride.first_name} {ride.last_name}
                          </td>
                          <td data-label="Phone">{ride.phone_number}</td>
                          <td data-label="Pickup location">{ride.pickup_location}</td>
                          <td data-label="Drop-off / Hourly">
                            {ride.hourly_duration
                              ? `Hourly: ${formatHourlyDuration(ride.hourly_duration)}`
                              : ride.dropoff_location}
                          </td>
                          <td data-label="Date">{formatDate(ride.pickup_date)}</td>
                          <td data-label="Pickup time">{formatTime(ride.pickup_time)}</td>
                          <td data-label="Status">
                            <span
                              className={`status-badge status-${ride.status}`}
                            >
                              {ride.status?.replaceAll("_", " ")}
                            </span>
                          </td>
                          <td>
                            <button
                              className="view-btn"
                              onClick={() =>
                                setExpandedRideId(
                                  expandedRideId === ride.id ? null : ride.id,
                                )
                              }
                            >
                              {expandedRideId === ride.id ? "Hide" : "View"}
                            </button>
                          </td>
                        </tr>
                        {expandedRideId === ride.id && (
                          <tr
                            key={`${ride.id}-details`}
                            className="ride-details-row"
                          >
                            <td colSpan="8">
                              <div className="ride-details-container">
                                <div className="ride-details-grid">
                                  <div className="detail-item">
                                    <label>Ride Number:</label>
                                    <span>#{ride.id}</span>
                                  </div>
                                  <div className="detail-item">
                                    <label>Service Type:</label>
                                    <span>{rideServiceTypes[ride.service_type ?? (ride.hourly_duration ? "hourly" : "point-to-point")]}</span>
                                  </div>
                                  <div className="detail-item">
                                    <label>Name:</label>
                                    <span>
                                      {ride.first_name} {ride.last_name}
                                    </span>
                                  </div>
                                  <div className="detail-item">
                                    <label>Phone:</label>
                                    <span>{ride.phone_number}</span>
                                  </div>
                                  <div className="detail-item">
                                    <label>Pickup Location:</label>
                                    <span>{ride.pickup_location}</span>
                                  </div>
                                  <div className="detail-item">
                                    <label>{ride.hourly_duration ? "Hourly Chauffeur:" : "Drop-off Location:"}</label>
                                    <span>
                                      {ride.hourly_duration ? formatHourlyDuration(ride.hourly_duration) : ride.dropoff_location}
                                      {ride.hourly_duration === "8+" && " (confirm exact duration with customer)"}
                                    </span>
                                  </div>
                                  <div className="detail-item">
                                    <label>Date:</label>
                                    <span>{formatDate(ride.pickup_date)}</span>
                                  </div>
                                  <div className="detail-item">
                                    <label>Pickup Time:</label>
                                    <span>{formatTime(ride.pickup_time)}</span>
                                  </div>
                                  <div className="detail-item">
                                    <label>Number of Passengers:</label>
                                    <span>{ride.num_passengers}</span>
                                  </div>
                                  {ride.luggage_count != null && (
                                    <div className="detail-item">
                                      <label>Pieces of Luggage:</label>
                                      <span>{ride.luggage_count}</span>
                                    </div>
                                  )}
                                  {ride.invoice_delivery && (
                                    <div className="detail-item full-width">
                                      <label>Invoice Delivery:</label>
                                      <span>{ride.invoice_delivery === "email"
                                        ? `Email: ${ride.invoice_email}`
                                        : `Text: ${ride.phone_number}`}</span>
                                    </div>
                                  )}
                                  <div className="detail-item">
                                    <label>Vehicle Type:</label>
                                    <span>
                                      {vehicleOptions[ride.vehicle_type] || ride.vehicle_type || "Not specified"}
                                    </span>
                                  </div>
                                  {ride.flight_information && (
                                    <div className="detail-item full-width">
                                      <label>Flight Information:</label>
                                      <span>{ride.flight_information}</span>
                                    </div>
                                  )}
                                  <div className="detail-item full-width">
                                    <label>Special Requests:</label>
                                    <span>
                                      {ride.special_requests ||
                                        "No special requests"}
                                    </span>
                                  </div>
                                  <div className="detail-item">
                                    <label>Status:</label>
                                    <span
                                      className={`status-badge status-${ride.status}`}
                                    >
                                      {ride.status?.replaceAll("_", " ")}
                                    </span>
                                  </div>
                                  <div className="detail-item">
                                    <label>Payment Status:</label>
                                    <span>{ride.paid_status?.replaceAll("_", " ") || "Not recorded"}</span>
                                  </div>
                                  {ride.square_customer_id && (
                                    <SquareCustomer key={ride.square_customer_id} id={ride.square_customer_id} />
                                  )}
                                  {ride.card_last4 && (
                                    <div className="detail-item">
                                      <label>Saved Card:</label>
                                      <span>{ride.card_brand?.replaceAll("_", " ") || "Card"} ending in {ride.card_last4}</span>
                                    </div>
                                  )}
                                  {ride.total_cost != null && (
                                    <div className="detail-item">
                                      <label>Quoted Price:</label>
                                      <span>${Number(ride.total_cost).toFixed(2)}</span>
                                    </div>
                                  )}
                                  {ride.sms_disabled && <p><strong>Text updates:</strong> Off for this booking</p>}
                                </div>
                                <div className="ride-actions">
                                  {ride.status === "approved" && ride.can_complete === true && (
                                    <button
                                      type="button"
                                      className="confirm-btn"
                                      onClick={() => handleRideStatus(ride.id, "completed")}
                                      disabled={actionLoading === ride.id}
                                    >
                                      {actionLoading === ride.id ? "Processing..." : "Complete Ride"}
                                    </button>
                                  )}
                                  {ride.status === "approved" && !ride.sms_disabled && (
                                    <DayBeforeConfirmation rideId={ride.id} token={token} />
                                  )}
                                  {import.meta.env.VITE_ENABLE_RIDE_REVIEW_SMS === "true" &&
                                    ["approved", "completed"].includes(ride.status) && !ride.sms_disabled &&
                                    ridesByPickup([ride]).past.length > 0 && (
                                      <RideReviewRequest rideId={ride.id} token={token} />
                                    )}
                                  <button
                                    className="edit-btn"
                                    onClick={() => {
                                      // Convert date from ISO format to YYYY-MM-DD
                                      const dateObj = new Date(
                                        ride.pickup_date,
                                      );
                                      const formattedDate = dateObj
                                        .toISOString()
                                        .split("T")[0];

                                      // Time should already be HH:mm:ss format
                                      const formattedTime = ride.pickup_time;

                                      setScheduleFormData({
                                        first_name: ride.first_name,
                                        last_name: ride.last_name,
                                        phone_number: ride.phone_number,
                                        pickup_location: ride.pickup_location,
                                        dropoff_location: ride.dropoff_location ?? "",
                                        service: ride.service_type ?? (ride.hourly_duration ? "hourly" : "point-to-point"),
                                        hourly_duration: ride.hourly_duration ?? "",
                                        pickup_date: formattedDate,
                                        pickup_time: formattedTime,
                                        num_passengers: ride.num_passengers,
                                        vehicle_type: ride.vehicle_type || "",
                                        luggage_count: ride.luggage_count ?? "",
                                        invoice_delivery: ride.invoice_delivery || "",
                                        invoice_email: ride.invoice_email || "",
                                        sms_disabled: ride.sms_disabled,
                                        special_requests:
                                          ride.special_requests || "",
                                        flight_information: ride.flight_information || "",
                                      });
                                      setEditingRideId(ride.id);
                                      setShowScheduleForm(true);
                                      setExpandedRideId(null);
                                    }}
                                  >
                                    Edit Ride
                                  </button>
                                  {["pending", "price_pending"].includes(ride.status) && !ride.square_card_id && !ride.sms_disabled && !ride.sms_consent_at && (
                                    <p>Booking SMS consent not recorded. Quoting is disabled.</p>
                                  )}
                                  {["pending", "price_pending"].includes(ride.status) && !ride.square_card_id && !ride.sms_disabled && ride.sms_consent_at && (
                                    <>
                                      <button
                                        className="price-btn"
                                        onClick={() =>
                                          setPriceRideId(
                                            priceRideId === ride.id
                                              ? null
                                              : ride.id,
                                          )
                                        }
                                      >
                                        {priceRideId === ride.id
                                          ? "Hide Price Form"
                                          : stagingOutbox ? "Save Price Quote" : "Send Price Quote"}
                                      </button>
                                      {priceRideId === ride.id && (
                                        <div className="price-form-inline">
                                          <input
                                            type="number"
                                            aria-label="Price quote in dollars"
                                            placeholder="Enter price ($)"
                                            value={priceQuoteAmount}
                                            onChange={(e) =>
                                              setPriceQuoteAmount(
                                                e.target.value,
                                              )
                                            }
                                            step="0.01"
                                            min="0.01"
                                          />
                                          <button
                                            className="submit-price-btn"
                                            onClick={() =>
                                              handleSendPrice(ride)
                                            }
                                            disabled={actionLoading === ride.id}
                                          >
                                            {actionLoading === ride.id
                                              ? "Saving..."
                                              : stagingOutbox ? "Save & Simulate" : "Send Quote"}
                                          </button>
                                        </div>
                                      )}
                                    </>
                                  )}
                                  {["pending", "price_pending", "customer_confirmed"].includes(ride.status) && (
                                    <button
                                      className="confirm-btn"
                                      onClick={() => handleRideStatus(ride.id, "approved")}
                                      disabled={actionLoading === ride.id}
                                    >
                                      {actionLoading === ride.id
                                        ? "Confirming..."
                                        : "Confirm Booking"}
                                    </button>
                                  )}
                                  <button
                                    className="cancel-btn"
                                    onClick={() => handleCancelRide(ride)}
                                    disabled={actionLoading === ride.id}
                                  >
                                    {actionLoading === ride.id
                                      ? "Cancelling..."
                                      : "Cancel Ride"}
                                  </button>
                                </div>
                              </div>
                            </td>
                          </tr>
                        )}
                      </Fragment>
                    ),
                  )}
                </tbody>
              </table>
            </div>
          )}
      </div>

      {showScheduleForm && (
        <div className="schedule-modal-overlay">
          <div className="schedule-modal">
            <div className="schedule-modal-header">
              <h2>{editingRideId ? "Edit Ride" : "Schedule a Ride"}</h2>
              <button
                className="close-btn"
                aria-label="Close ride form"
                onClick={() => {
                  setShowScheduleForm(false);
                  setEditingRideId(null);
                }}
              >
                ✕
              </button>
            </div>

            {scheduleError && (
              <div className="schedule-error">{scheduleError}</div>
            )}

            <form onSubmit={handleScheduleSubmit} className="schedule-form">
              <div className="form-section">
                <h3>Client Information</h3>
                <div className="form-row">
                  <div className="form-group">
                    <label htmlFor="first_name">First Name *</label>
                    <input
                      type="text"
                      id="first_name"
                      name="first_name"
                      value={scheduleFormData.first_name}
                      onChange={handleScheduleChange}
                      required
                    />
                  </div>
                  <div className="form-group">
                    <label htmlFor="last_name">Last Name *</label>
                    <input
                      type="text"
                      id="last_name"
                      name="last_name"
                      value={scheduleFormData.last_name}
                      onChange={handleScheduleChange}
                      required
                    />
                  </div>
                </div>
                <div className="form-row">
                  <div className="form-group">
                    <label htmlFor="phone_number">Phone Number *</label>
                    <input
                      type="tel"
                      id="phone_number"
                      name="phone_number"
                      value={scheduleFormData.phone_number}
                      onChange={handleScheduleChange}
                      placeholder="+1 (555) 000-0000"
                      required
                    />
                  </div>
                </div>
              </div>

              <div className="form-section">
                <h3>Trip Details</h3>
                {!editingRideId && (
                  <div className="form-group">
                    <label htmlFor="schedule-service">Service Type</label>
                    <select id="schedule-service" name="service" value={scheduleFormData.service} onChange={handleScheduleChange}>
                      {Object.entries(rideServiceTypes).map(([value, label]) => (
                        <option key={value} value={value}>{label}</option>
                      ))}
                    </select>
                  </div>
                )}
                <div className="form-row">
                  <div className="form-group">
                    <label htmlFor="pickup_location">Pickup Location *</label>
                    <input
                      type="text"
                      id="pickup_location"
                      name="pickup_location"
                      value={scheduleFormData.pickup_location}
                      onChange={handleScheduleChange}
                      placeholder="Enter pickup address"
                      required
                    />
                  </div>
                  {hourlySchedule ? (
                    <HourlyDurationField value={scheduleFormData.hourly_duration} onChange={handleScheduleChange} />
                  ) : <div className="form-group">
                    <label htmlFor="dropoff_location">
                      Drop-off Location *
                    </label>
                    <input
                      type="text"
                      id="dropoff_location"
                      name="dropoff_location"
                      value={scheduleFormData.dropoff_location}
                      onChange={handleScheduleChange}
                      placeholder="Enter drop-off address"
                      required
                    />
                  </div>}
                </div>

                <div className="form-row">
                  <div className="form-group">
                    <label htmlFor="pickup_date">Pickup Date *</label>
                    <input
                      type="date"
                      id="pickup_date"
                      name="pickup_date"
                      value={scheduleFormData.pickup_date}
                      onChange={handleScheduleChange}
                      required
                    />
                  </div>
                  <div className="form-group">
                    <label htmlFor="pickup_time">Pickup Time *</label>
                    <input
                      type="time"
                      id="pickup_time"
                      name="pickup_time"
                      value={scheduleFormData.pickup_time}
                      onChange={handleScheduleChange}
                      required
                    />
                  </div>
                </div>

                <div className="form-row">
                  <div className="form-group">
                    <label htmlFor="vehicle_type">Vehicle Type{!editingRideId && !hourlySchedule && " *"}</label>
                    <select
                      id="vehicle_type"
                      name="vehicle_type"
                      value={scheduleFormData.vehicle_type}
                      onChange={handleScheduleChange}
                      required={!editingRideId && !hourlySchedule}
                    >
                      <option value="" disabled>Choose a vehicle</option>
                      {Object.entries(vehicleOptions).map(([value, label]) => (
                        <option key={value} value={value}>{label}</option>
                      ))}
                    </select>
                  </div>
                  <div className="form-group">
                    <label htmlFor="num_passengers">
                      Number of Passengers *
                    </label>
                    <input
                      type="number"
                      id="num_passengers"
                      name="num_passengers"
                      min="1"
                      value={scheduleFormData.num_passengers}
                      onChange={handleScheduleChange}
                      required
                    />
                  </div>
                  {!hourlySchedule && <div className="form-group">
                    <label htmlFor="luggage_count">Pieces of Luggage{!editingRideId && " *"}</label>
                    <input type="number" id="luggage_count" name="luggage_count"
                      min="0" step="1" required={!editingRideId}
                      value={scheduleFormData.luggage_count} onChange={handleScheduleChange} />
                  </div>}
                </div>
              </div>

              <div className="form-section">
                {!hourlySchedule && <div className="form-group">
                  <label htmlFor="flight_information">Flight Information (optional)</label>
                  <input id="flight_information" name="flight_information" maxLength={200}
                    placeholder="e.g., Delta DL123, arriving at JFK Terminal 4"
                    value={scheduleFormData.flight_information} onChange={handleScheduleChange} />
                </div>}
                {!editingRideId && (
                  <div className="form-group">
                    <label>
                      <input type="checkbox" name="sms_disabled" checked={scheduleFormData.sms_disabled}
                        onChange={handleScheduleChange} /> Do not send any texts for this booking.
                    </label>
                    <label htmlFor="schedule-quote">Price quote ($) {scheduleFormData.sms_disabled ? "(optional, not sent)" : "*"}</label>
                    <input id="schedule-quote" name="total_cost" type="number" min="0.01"
                      max="99999999.99" step="0.01" required={!scheduleFormData.sms_disabled} value={scheduleFormData.total_cost}
                      onChange={handleScheduleChange} />
                    {!scheduleFormData.sms_disabled && <label>
                      <input type="checkbox" name="sms_consent" required checked={scheduleFormData.sms_consent}
                        onChange={handleScheduleChange} /> The customer agreed to receive the quote and ride updates by text.
                    </label>}
                  </div>
                )}
                <div className="form-row">
                  <div className="form-group">
                    <label htmlFor="invoice_delivery">Invoice Delivery</label>
                    <select id="invoice_delivery" name="invoice_delivery"
                      value={scheduleFormData.invoice_delivery} onChange={handleScheduleChange}>
                      <option value="" disabled={Boolean(editingRideId)}>Not specified</option>
                      {!scheduleFormData.sms_disabled && <option value="text">Text message</option>}
                      <option value="email">Email</option>
                    </select>
                  </div>
                  {scheduleFormData.invoice_delivery === "email" && (
                    <div className="form-group">
                      <label htmlFor="invoice_email">Invoice Email Address *</label>
                      <input type="email" id="invoice_email" name="invoice_email"
                        maxLength={254} pattern=".+@.+\..+" required
                        value={scheduleFormData.invoice_email} onChange={handleScheduleChange} />
                    </div>
                  )}
                </div>
                <div className="form-group">
                  <label htmlFor="special_requests">Special Requests</label>
                  <textarea
                    id="special_requests"
                    name="special_requests"
                    value={scheduleFormData.special_requests}
                    onChange={handleScheduleChange}
                    placeholder="Enter any special requests or notes"
                    rows="3"
                  />
                </div>
              </div>

              <div className="schedule-form-actions">
                <button
                  type="button"
                  className="cancel-btn"
                  onClick={() => setShowScheduleForm(false)}
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="submit-btn"
                  disabled={scheduleLoading}
                >
                  {scheduleLoading
                    ? editingRideId
                      ? "Updating..."
                      : "Scheduling..."
                    : editingRideId
                      ? "Update Ride"
                      : scheduleFormData.sms_disabled ? "Schedule Ride Without Texts" : "Schedule Ride and Send Quote"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
