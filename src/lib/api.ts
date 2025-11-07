const API_BASE = import.meta.env.VITE_API_BASE ?? "http://localhost:8080";

export type Clinic = {
  id: string;
  clinic: string;
  location: string;
  scheduleLabel: string;
  ruleType: "weekdays" | "firstSunday" | "lastSunday" | "lastSaturday" | "secondWeekend";
  weekdays?: string | null;
};

export type AppointmentRequest = {
  clinicId: string;
  date: string; // yyyy-mm-dd
  mobile: string;
  fullName: string;
  gender: "Male" | "Female" | "Other";
  dob: string; // yyyy-mm-dd
  city: string;
  district: string;
  state: string;
};



export type AppointmentResponse = {
  id: number;
  clinicId: string;
  clinic: string;
  location: string;
  date: string;
  fullName: string;
  mobile: string;
};

export type PatientProfileResponse = {
  mobile: string;
  fullName: string;
  gender: "Male" | "Female" | "Other";
  dob: string;      // ISO yyyy-mm-dd
  city: string;
  district: string;
  state: string;
};

export async function getClinics(): Promise<Clinic[]> {
  const res = await fetch(`${API_BASE}/api/clinics`);
  if (!res.ok) throw new Error(`Failed to fetch clinics (${res.status})`);
  return res.json();
}

export async function createAppointment(payload: AppointmentRequest): Promise<AppointmentResponse> {
  const res = await fetch(`${API_BASE}/api/appointments`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(payload),
  });
  if (!res.ok) {
    const text = await res.text();
    throw new Error(text || "Failed to create appointment");
  }
  return res.json();
}

export async function getPatientByMobile(mobile: string): Promise<PatientProfileResponse | null> {
  // ensure digits only
  const digits = mobile.replace(/\D/g, "").slice(-10);
  const url = new URL(`${API_BASE}/api/appointments/last`);
  url.searchParams.set("mobile", digits);

  console.log("[prefill] GET", url.toString());
  const res = await fetch(url.toString());
  console.log("[prefill] status", res.status);

  if (res.status === 404) return null;
  if (!res.ok) {
    const text = await res.text();
    throw new Error(text || `Lookup failed (${res.status})`);
  }
  return res.json();
}