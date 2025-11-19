export interface PatientRecord {
  id: number;
  patientName: string;
  appointmentTimeISO: string; // e.g. '2025-11-18T09:00:00Z'
  locationId: number;
  locationName: string;
  type: string;        // Consultation / Follow-up etc.
  status: string;      // Pending / Completed / Cancelled
  notes?: string;
}

export interface PatientRecordQuery {
  date?: string;       // 'YYYY-MM-DD'
  locationId?: number; // numeric id
}

/**
 * Fetch patient records filtered by optional date and/or location.
 * If neither supplied, returns [] (you could change to a default set).
 */
export async function fetchPatientRecords(q: PatientRecordQuery): Promise<PatientRecord[]> {
  const params = new URLSearchParams();
  if (q.date) params.set("date", q.date);
  if (q.locationId != null) params.set("locationId", String(q.locationId));

  const res = await fetch(`/api/doctor/patient-records?${params.toString()}`, {
    credentials: "include",
  });

  if (!res.ok) {
    throw new Error(`Failed to load patient records (${res.status})`);
  }
  return res.json();
}