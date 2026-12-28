import { useEffect, useRef, useState } from "react";
import { importLibrary, setOptions } from "@googlemaps/js-api-loader";

const key = import.meta.env.VITE_GOOGLE_MAPS_API_KEY?.trim();
if (key) setOptions({ key, v: "weekly" });

function AddressField({ name, label, value, onChange, places, onError }) {
  const [manual, setManual] = useState(false);
  const [searching, setSearching] = useState(false);
  const [predictions, setPredictions] = useState([]);
  const [active, setActive] = useState(-1);
  const [message, setMessage] = useState("");
  const [announcement, setAnnouncement] = useState("");
  const session = useRef(null);
  const selection = useRef(0);
  const input = useRef(null);
  const list = useRef(null);
  const enabled = places && !manual;
  const open = enabled && searching && predictions.length > 0;
  const listId = `${name}-suggestions`;

  useEffect(() => {
    if (!enabled || !searching || !value.trim()) return;
    let current = true;
    const timer = setTimeout(async () => {
      setMessage("Searching for addresses...");
      try {
        session.current ??= new places.AutocompleteSessionToken();
        const { suggestions } = await places.AutocompleteSuggestion.fetchAutocompleteSuggestions({
          input: value.trim(),
          sessionToken: session.current,
        });
        if (!current) return;
        const results = suggestions.map(item => item.placePrediction).filter(Boolean);
        setPredictions(results);
        setMessage(results.length ? "" : "No matches. Keep typing or enter the address manually.");
      } catch (error) {
        if (!current) return;
        console.error("Google address search failed:", error);
        setMessage("");
        onError(true);
      }
    }, 300);
    return () => {
      current = false;
      clearTimeout(timer);
    };
  }, [enabled, searching, value, places, onError]);

  function reset() {
    selection.current++;
    session.current = null;
    setSearching(false);
    setPredictions([]);
    setActive(-1);
    setMessage("");
    setAnnouncement("");
  }

  async function select(prediction) {
    reset();
    const request = selection.current;
    onChange(name, prediction.text.toString());
    // The first fetchFields on this prediction completes its billing session.
    try {
      const place = prediction.toPlace();
      await place.fetchFields({ fields: ["formattedAddress"] });
      if (selection.current === request && place.formattedAddress) {
        setAnnouncement(`Selected: ${place.formattedAddress}`);
      }
    } catch (error) {
      console.error("Google address details failed:", error);
      if (selection.current === request) {
        setMessage("Could not confirm address details. Please check the selected address.");
      }
    }
  }

  function navigate(event) {
    if (event.nativeEvent.isComposing) return;
    if (event.key === "Escape" && searching) {
      event.preventDefault();
      reset();
    } else if (open && ["ArrowDown", "ArrowUp"].includes(event.key)) {
      event.preventDefault();
      const last = predictions.length - 1;
      const next = event.key === "ArrowDown" ? (active === last ? 0 : active + 1)
        : (active <= 0 ? last : active - 1);
      setActive(next);
      list.current.children[next].scrollIntoView({ block: "nearest" });
    } else if (open && event.key === "Enter" && active >= 0) {
      event.preventDefault();
      select(predictions[active]);
    }
  }

  return (
    <div className="form-group">
      <label htmlFor={name}>{label} Location *</label>
      <div className="address-input">
        <input
          ref={input}
          id={name}
          name={name}
          required
          value={value}
          placeholder={`Enter ${label.toLowerCase()} address`}
          autoComplete="off"
          role={enabled ? "combobox" : undefined}
          aria-autocomplete={enabled ? "list" : undefined}
          aria-expanded={enabled ? open : undefined}
          aria-controls={open ? listId : undefined}
          aria-activedescendant={open && active >= 0 ? `${listId}-${active}` : undefined}
          onKeyDown={navigate}
          onBlur={reset}
          onChange={(event) => {
            selection.current++;
            setPredictions([]);
            setActive(-1);
            setMessage("");
            setAnnouncement("");
            setSearching(true);
            if (!event.target.value.trim()) session.current = null;
            onChange(name, event.target.value);
          }}
        />
        {open && (
          <div className="address-results" onMouseDown={event => event.preventDefault()}>
            <ul ref={list} role="listbox" id={listId} aria-label={`${label} suggestions`}>
              {predictions.map((prediction, index) => (
                <li key={prediction.placeId} role="option" id={`${listId}-${index}`}
                  aria-selected={active === index} onClick={() => select(prediction)}>
                  {prediction.text.toString()}
                </li>
              ))}
            </ul>
            <div className="address-attribution" translate="no">Google Maps</div>
          </div>
        )}
      </div>
      <div role="status" className="address-status">
        {message}
        <span className="address-count">
          {open ? `${predictions.length} suggestions available` : announcement}
        </span>
      </div>
      {places && (
        <button
          type="button"
          className="address-toggle"
          onClick={() => {
            setManual(!manual);
            setSearching(manual);
            input.current.focus();
          }}
        >
          {manual ? "Search Google Maps" : "Enter manually"}
        </button>
      )}
    </div>
  );
}

export default function RideAddresses({ pickup, dropoff, onChange, pickupOnly = false }) {
  const [places, setPlaces] = useState(null);
  const [unavailable, setUnavailable] = useState(!key);
  const [preview, setPreview] = useState(false);

  useEffect(() => {
    if (!key) return;
    let active = true;
    importLibrary("places").then(
      (library) => { if (active) setPlaces(library); },
      (error) => {
        console.error("Google Places failed to load:", error);
        if (active) setUnavailable(true);
      },
    );
    return () => { active = false; };
  }, []);

  const fields = {
    places: unavailable ? null : places,
    onError: setUnavailable,
    onChange: (name, value) => {
      setPreview(false);
      onChange(name, value);
    },
  };

  return (
    <>
      {unavailable && (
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
