import { useEffect, useState } from "react";
import { importLibrary, setOptions } from "@googlemaps/js-api-loader";

const key = import.meta.env.VITE_GOOGLE_MAPS_API_KEY?.trim();
if (key) setOptions({ key, v: "weekly" });

function AddressField({ name, label, value, onChange, placesReady, onError }) {
  const [manual, setManual] = useState(false);
  const search = placesReady && !manual && !value;
  const placeholder = `Enter ${label.toLowerCase()} address`;

  return (
    <div className="form-group">
      <label htmlFor={name}>{label} Location *</label>
      {search ? (
        <gmp-place-autocomplete
          id={name}
          description={`${label} Location`}
          placeholder={placeholder}
          ongmp-select={({ placePrediction }) => onChange(name, placePrediction.text.toString())}
          ongmp-error={onError}
        />
      ) : (
        <input
          id={name}
          name={name}
          required
          value={value}
          placeholder={placeholder}
          onChange={(event) => {
            setManual(true);
            onChange(name, event.target.value);
          }}
        />
      )}
      {placesReady && (
        <button
          type="button"
          className="address-toggle"
          onClick={() => {
            setManual(search);
            if (!search) onChange(name, "");
          }}
        >
          {search ? "Enter manually" : "Search Google Maps"}
        </button>
      )}
    </div>
  );
}

export default function RideAddresses({ pickup, dropoff, onChange, pickupOnly = false }) {
  const [status, setStatus] = useState(key ? "loading" : "unavailable");
  const [preview, setPreview] = useState(false);

  useEffect(() => {
    if (!key) return;
    let active = true;
    importLibrary("places").then(
      () => { if (active) setStatus("ready"); },
      (error) => {
        console.error("Google Places failed to load:", error);
        if (active) setStatus("unavailable");
      },
    );
    return () => { active = false; };
  }, []);

  const fields = {
    placesReady: status === "ready",
    onError: () => setStatus("unavailable"),
    onChange: (name, value) => {
      setPreview(false);
      onChange(name, value);
    },
  };

  return (
    <>
      {status === "unavailable" && (
        <p className="address-notice" role="status">
          Google Maps suggestions are unavailable. Please enter {pickupOnly ? "your pickup address" : "both addresses"} manually.
        </p>
      )}
      <div className="form-row">
        <AddressField {...fields} name="pickup_location" label="Pickup" value={pickup} />
        {!pickupOnly && <AddressField {...fields} name="dropoff_location" label="Drop-off" value={dropoff} />}
      </div>
      {!pickupOnly && key && pickup.trim() && dropoff.trim() && (
        <div className="route-preview">
          <button type="button" className="address-toggle" aria-expanded={preview}
            onClick={() => setPreview(!preview)}>
            {preview ? "Hide route map" : "Preview route on Google Maps"}
          </button>
          {preview && (
            <iframe
              title="Driving route from pickup to drop-off"
              referrerPolicy="strict-origin-when-cross-origin"
              src={`https://www.google.com/maps/embed/v1/directions?${new URLSearchParams({
                key, origin: pickup.trim(), destination: dropoff.trim(), mode: "driving",
              })}`}
            />
          )}
        </div>
      )}
    </>
  );
}
