import React, { useEffect, useState } from "react";
import { fetchAnalytics, type AnalyticsRecord,  } from "../lib/analyticsApi";

interface LocationOption { id: string; name: string; }

async function fetchLocations(): Promise<LocationOption[]> {
  try {
    const res = await fetch("/api/locations", { credentials: "include" });
    if (!res.ok) throw new Error();
    return await res.json();
  } catch {
    // Fallback seed values
    return [
      { id: "loc-1", name: "Bhubaneswar." },
      { id: "loc-2", name: "Chandrasekharpur, Bhubaneswar" },
      { id: "loc-3", name: "Midnapore, West Bengal." },
      { id: "loc-4", name: "Balasore " },
      { id: "loc-5", name: "Angul, Odisha " },
      { id: "loc-6", name: "Keshiyari More Rail Gate, Belda, West Bengal." },
    ];
  }
}

function todayYMD(): string {
  return new Date().toISOString().slice(0, 10);
}

const AnalyticsPage: React.FC = () => {
  const [from, setFrom] = useState<string>(todayYMD());
  const [to, setTo] = useState<string>(todayYMD());
  const [locationId, setLocationId] = useState<string>("");
  const [locations, setLocations] = useState<LocationOption[]>([]);
  const [records, setRecords] = useState<AnalyticsRecord[]>([]);
  const [loading, setLoading] = useState(false);
  const [err, setErr] = useState<string | null>(null);

  useEffect(() => { fetchLocations().then(setLocations); }, []);

  async function runSearch() {
    setLoading(true);
    setErr(null);
    setRecords([]);
    try {
        const data = await fetchAnalytics({
          from: from || undefined,
          to: to || undefined,
          locationId: locationId || undefined,
        });
        setRecords(data);
    } catch (e: any) {
        setErr(e.message || "Failed to load analytics");
    } finally {
        setLoading(false);
    }
  }

  function resetAll() {
    const t = todayYMD();
    setFrom(t);
    setTo(t);
    setLocationId("");
    setRecords([]);
    setErr(null);
  }

  const total = records.length;

  return (
    <div style={styles.page}>
      <h1 style={styles.title}>Analytics: Patient Records</h1>
      <p style={styles.desc}>
        Filter by date range and/or location. Leave a date blank if you only want to filter by location.
      </p>

      <div style={styles.filtersWrap}>
        <div style={styles.filterBlock}>
          <label style={styles.label}>From Date</label>
          <input
            type="date"
            value={from}
            onChange={(e) => setFrom(e.target.value)}
            style={styles.input}
          />
        </div>

        <div style={styles.filterBlock}>
          <label style={styles.label}>To Date</label>
          <input
            type="date"
            value={to}
            onChange={(e) => setTo(e.target.value)}
            style={styles.input}
          />
        </div>

        <div style={styles.filterBlock}>
          <label style={styles.label}>Location</label>
          <select
            value={locationId}
            onChange={(e) => setLocationId(e.target.value)}
            style={styles.input}
          >
            <option value="">All / Any</option>
            {locations.map(l => <option key={l.id} value={l.id}>{l.name}</option>)}
          </select>
        </div>

        <div style={styles.actions}>
          <button onClick={runSearch} style={styles.runBtn}>Search</button>
          <button onClick={resetAll} style={styles.resetBtn}>Reset</button>
        </div>
      </div>

      {err && <div style={styles.errorBox}>{err}</div>}
      {loading && <div style={styles.loadingBox}>Loading…</div>}

      {!loading && !err && records.length === 0 && (from || to || locationId) && (
        <div style={styles.emptyBox}>No records found for the selected filters.</div>
      )}

      {!loading && !err && records.length === 0 && !from && !to && !locationId && (
        <div style={styles.emptyBox}>Enter filters and click Search.</div>
      )}

      {!loading && !err && records.length > 0 && (
        <div style={styles.tableWrap}>
          <table style={styles.table}>
            <thead>
              <tr style={styles.theadRow}>
                <th style={styles.th}>SL.NO</th>
                <th style={styles.th}>Patient Name</th>
                <th style={styles.th}>Date</th>
                <th style={styles.th}>Location</th>
              </tr>
            </thead>
            <tbody>
              {records.map((r, idx) => (
                <tr key={r.id} style={styles.tbodyRow}>
                  <td style={styles.td}>{idx + 1}</td>
                  <td style={styles.td}>{r.patientName}</td>
                  <td style={styles.td}>{r.appointmentDate}</td>
                  <td style={styles.td}>{r.location}</td>
                </tr>
              ))}
            </tbody>
            <tfoot>
              <tr>
                <td colSpan={4} style={{ ...styles.td, fontWeight: 700, textAlign: "right" }}>
                  Total Patients: {total}
                </td>
              </tr>
            </tfoot>
          </table>
        </div>
      )}
    </div>
  );
};

const styles: Record<string, React.CSSProperties> = {
  page: {
    minHeight: "100vh",
    background: "#0c0d0f",
    color: "#f1f5f9",
    fontFamily: "system-ui, -apple-system, Segoe UI, Roboto, sans-serif",
    padding: "1.3rem 1.5rem 2.5rem",
  },
  title: {
    margin: "0 0 0.75rem",
    fontSize: "1.35rem",
    fontWeight: 700,
    letterSpacing: ".5px",
  },
  desc: {
    margin: "0 0 1.3rem",
    fontSize: ".8rem",
    color: "#94a3b8",
    lineHeight: 1.4,
    maxWidth: "640px",
  },
  filtersWrap: {
    display: "flex",
    flexWrap: "wrap",
    gap: "1rem",
    marginBottom: "1.2rem",
    alignItems: "flex-end",
  },
  filterBlock: {
    display: "flex",
    flexDirection: "column",
    gap: ".4rem",
  },
  label: {
    fontSize: ".6rem",
    fontWeight: 700,
    letterSpacing: ".55px",
    textTransform: "uppercase",
    color: "#5f6b78",
  },
  input: {
    background: "#14181d",
    color: "#e5eaf0",
    border: "1px solid #26313b",
    borderRadius: "8px",
    padding: ".5rem .65rem",
    fontSize: ".72rem",
    minWidth: "160px",
    outline: "none",
  },
  actions: {
    display: "flex",
    gap: ".75rem",
  },
  runBtn: {
    background: "#2563eb",
    color: "#fff",
    border: "1px solid #1d4ed8",
    borderRadius: "8px",
    padding: ".55rem .9rem",
    fontSize: ".7rem",
    fontWeight: 700,
    letterSpacing: ".5px",
    cursor: "pointer",
  },
  resetBtn: {
    background: "#1e293b",
    color: "#cbd5e1",
    border: "1px solid #2d3f53",
    borderRadius: "8px",
    padding: ".55rem .9rem",
    fontSize: ".7rem",
    fontWeight: 700,
    letterSpacing: ".5px",
    cursor: "pointer",
  },
  errorBox: {
    background: "#2b1a1a",
    border: "1px solid #3d2626",
    color: "#fca5a5",
    padding: ".6rem .8rem",
    borderRadius: "8px",
    fontSize: ".68rem",
    fontWeight: 600,
  },
  loadingBox: {
    background: "#162029",
    border: "1px solid #23303b",
    color: "#cbd5e1",
    padding: ".6rem .8rem",
    borderRadius: "8px",
    fontSize: ".68rem",
    fontWeight: 600,
  },
  emptyBox: {
    background: "#111417",
    border: "1px dashed #1e262d",
    color: "#94a3b8",
    padding: ".65rem .8rem",
    borderRadius: "8px",
    fontSize: ".68rem",
    fontWeight: 600,
  },
  tableWrap: {
    overflowX: "auto",
    background: "#111417",
    border: "1px solid #1e262d",
    borderRadius: "10px",
    padding: ".75rem",
  },
  table: {
    width: "100%",
    borderCollapse: "collapse",
    fontSize: ".72rem",
  },
  theadRow: {
    background: "#162029",
  },
  tbodyRow: {
    background: "#12171c",
  },
  th: {
    textAlign: "left",
    padding: ".5rem .55rem",
    fontWeight: 700,
    letterSpacing: ".6px",
    fontSize: ".6rem",
    color: "#aebecd",
    textTransform: "uppercase",
  },
  td: {
    padding: ".45rem .55rem",
    borderTop: "1px solid #1d252c",
    color: "#dbe4ea",
  },
};

export default AnalyticsPage;