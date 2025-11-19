import React, { useEffect, useState, useMemo } from "react";
import { fetchPatientRecords, PatientRecord } from "../../lib/doctorApi.patientRecords";

interface LocationOption {
  id: number;
  name: string;
}

interface PatientRecordsPanelProps {
  locations: LocationOption[];           // supply from parent (cached list)
  defaultDate?: string;                  // e.g. new Date().toISOString().slice(0,10)
  className?: string;
}

const PatientRecordsPanel: React.FC<PatientRecordsPanelProps> = ({
  locations,
  defaultDate,
  className = "",
}) => {
  const [locationId, setLocationId] = useState<number | undefined>(undefined);
  const [date, setDate] = useState<string | undefined>(defaultDate);
  const [records, setRecords] = useState<PatientRecord[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Debounce triggers so rapid changes don't spam the API.
  const queryKey = useMemo(() => `${locationId || "-"}|${date || "-"}`, [locationId, date]);

  useEffect(() => {
    // If no filters chosen, clear list (or load default day if you prefer)
    if (!locationId && !date) {
      setRecords([]);
      setError(null);
      return;
    }

    let cancelled = false;
    (async () => {
      setLoading(true);
      setError(null);
      try {
        const data = await fetchPatientRecords({ locationId, date });
        if (!cancelled) setRecords(data);
      } catch (e: any) {
        if (!cancelled) setError(e.message || "Failed to load records");
      } finally {
        if (!cancelled) setLoading(false);
      }
    })();

    return () => {
      cancelled = true;
    };
  }, [queryKey, locationId, date]);

  return (
    <div className={`panel-base patient-records-panel ${className}`}>
      <header className="panel-header">
        <h3 className="panel-title">Patient Records</h3>
        <div className="filters-row">
          <label className="filter-field">
            <span className="filter-label">Location</span>
            <select
              value={locationId ?? ""}
              onChange={(e) =>
                setLocationId(e.target.value ? Number(e.target.value) : undefined)
              }
              className="filter-select"
            >
              <option value="">All / (none selected)</option>
              {locations.map(loc => (
                <option key={loc.id} value={loc.id}>{loc.name}</option>
              ))}
            </select>
          </label>

          <label className="filter-field">
            <span className="filter-label">Date</span>
            <input
              type="date"
              value={date ?? ""}
              onChange={(e) => setDate(e.target.value || undefined)}
              className="filter-input"
            />
          </label>

          {/* Clear button appears only if something set */}
          {(locationId || date) && (
            <button
              type="button"
              className="filter-clear-btn"
              onClick={() => {
                setLocationId(undefined);
                setDate(undefined);
              }}
            >
              Reset
            </button>
          )}
        </div>
      </header>

      <div className="panel-body">
        {loading && (
          <div className="loading-state">Loading records…</div>
        )}
        {error && !loading && (
          <div className="error-state" role="alert">{error}</div>
        )}

        {!loading && !error && records.length === 0 && (locationId || date) && (
          <div className="empty-state">
            No records found for the selected {locationId && "location"}{locationId && date && " and "}{date && "date"}.
          </div>
        )}

        {!locationId && !date && (
          <div className="empty-state subtle">
            Select a location or a date (or both) to view patient records.
          </div>
        )}

        {!loading && !error && records.length > 0 && (
          <ul className="records-list">
            {records.map(r => {
              const time = new Date(r.appointmentTimeISO);
              const timeStr = time.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });
              return (
                <li key={r.id} className="record-row">
                  <div className="record-main">
                    <span className="record-time">{timeStr}</span>
                    <span className="record-name">{r.patientName}</span>
                    <span className="record-type">{r.type}</span>
                  </div>
                  <div className="record-meta">
                    <span className={`status-badge status-${r.status.toLowerCase()}`}>{r.status}</span>
                    <span className="record-location">{r.locationName}</span>
                  </div>
                  {r.notes && <div className="record-notes">{r.notes}</div>}
                </li>
              );
            })}
          </ul>
        )}
      </div>
    </div>
  );
};

export default PatientRecordsPanel;