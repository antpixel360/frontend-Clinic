// Generic analytics fetch. Returns list of AppointmentListItem-like rows.
export interface AnalyticsRecord {
  id: number;
  patientName: string;
  appointmentDate: string;
  location: string;
}

export interface AnalyticsQuery {
  from?: string;
  to?: string;
  locationId?: string;
}

export async function fetchAnalytics(q: AnalyticsQuery): Promise<AnalyticsRecord[]> {
  const params = new URLSearchParams();
  if (q.from) params.set("from", q.from);
  if (q.to) params.set("to", q.to);
  if (q.locationId) params.set("locationId", q.locationId);

  // Allow location-only queries (no date) per your requirement.
  // If NOTHING provided, return empty list (caller can show a message).
  if ([...params.keys()].length === 0) return [];

  const res = await fetch(`/api/appointments/analytics?${params.toString()}`, {
    credentials: "include",
  });

  if (!res.ok) throw new Error(`Analytics request failed (${res.status})`);

  const data = await res.json();

  // Backend returns { from, to, locationId, count, items }.
  const list = Array.isArray(data?.items) ? data.items : Array.isArray(data) ? data : [];

  return list.map((r: any): AnalyticsRecord => ({
    id: Number(r.id),
    patientName: r.patientName || r.fullName || "Unknown",
    appointmentDate: r.appointmentDate
      || (r.appointmentTimeISO ? String(r.appointmentTimeISO).slice(0, 10) : ""),
    location: r.location || r.locationId || "",
  }));
}