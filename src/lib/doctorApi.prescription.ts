export interface PrescriptionItem {
  id: number;
  appointmentId: number;
  mobile: string;
  patientName: string;
  text: string;
  weight?: string;
  bloodPressure?: string;
  nextVisit?: string;
  createdAt: string;
}

function authHeaders(): HeadersInit {
  const token = localStorage.getItem("doctorToken");
  return token ? { Authorization: `Bearer ${token}` } : {};
}

export async function fetchPrescriptionsByMobile(mobile: string): Promise<PrescriptionItem[]> {
  const res = await fetch(`/api/prescriptions/by-mobile?mobile=${encodeURIComponent(mobile)}`, {
    headers: { ...authHeaders() }
  });
  if (!res.ok) throw new Error(`prescriptions by mobile failed (${res.status})`);
  return await res.json();
}

export async function fetchPrescriptionsByAppointment(appointmentId: number): Promise<PrescriptionItem[]> {
  const res = await fetch(`/api/prescriptions/by-appointment?appointmentId=${appointmentId}`, {
    headers: { ...authHeaders() }
  });
  if (!res.ok) throw new Error(`prescriptions by appointment failed (${res.status})`);
  return await res.json();
}

export async function createPrescription(payload: {
  appointmentId: number;
  text: string;
  weight?: string;
  bloodPressure?: string;
  nextVisit?: string;
}): Promise<PrescriptionItem> {
  const res = await fetch(`/api/prescriptions`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      ...authHeaders()
    },
    body: JSON.stringify(payload)
  });
  if (!res.ok) throw new Error(`create prescription failed (${res.status})`);
  return await res.json();
}