import { formatHourlyDuration, hourlyDurations } from "../hourlyDuration";

export default function HourlyDurationField({ value, onChange }) {
  return (
    <div className="form-group">
      <label htmlFor="hourly_duration">Requested Hours *</label>
      <select id="hourly_duration" name="hourly_duration" value={value} onChange={onChange} required>
        <option value="">Choose a duration</option>
        {hourlyDurations.map((duration) => (
          <option key={duration} value={duration}>{formatHourlyDuration(duration)}</option>
        ))}
      </select>
      {value === "8+" && <p>We&apos;ll confirm the exact duration with you before booking.</p>}
    </div>
  );
}
