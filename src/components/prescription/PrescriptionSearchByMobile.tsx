import React, { useState } from 'react';
import { fetchPrescriptionsByMobile, type PrescriptionItem } from '../../lib/doctorApi.prescription';


export function PrescriptionSearchByMobile() {
  const [mobile, setMobile] = useState('');
  const [results, setResults] = useState<PrescriptionItem[]>([]);
  const [loading, setLoading] = useState(false);
  const [err, setErr] = useState<string|null>(null);

  async function handleSearch() {
    setLoading(true);
    setErr(null);
    try {
      const list = await fetchPrescriptionsByMobile(mobile);
      setResults(list);
    } catch (e: any) {
      setErr(e?.message || 'Failed');
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="prescription-search">
      <div style={{ display:'flex', gap:8 }}>
        <input
          value={mobile}
          onChange={e => setMobile(e.target.value)}
          placeholder="Enter mobile"
          className="prescription-modal__input"
        />
        <button onClick={handleSearch} disabled={!mobile || loading}>Search</button>
      </div>
      {err && <div className="prescription-modal__error">{err}</div>}
      {loading && <div>Loading...</div>}
      {!loading && results.length === 0 && mobile && !err && (
        <div>No prescriptions found.</div>
      )}
      {results.length > 0 && (
        <div className="rx-history-list">
          {results.map(p => (
            <div key={p.id} className="rx-history-item">
              <div>
                <strong>{p.patientName}</strong> (Appt #{p.appointmentId})
              </div>
              <div>
                {new Date(p.createdAt).toLocaleString()}
              </div>
              <pre style={{ whiteSpace:'pre-wrap', margin:0 }}>{p.text}</pre>
              <div className="rx-meta">
                {p.weight && <span>Wt: {p.weight}</span>}
                {p.bloodPressure && <span>BP: {p.bloodPressure}</span>}
                {p.nextVisit && <span>Next: {p.nextVisit}</span>}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}