import { dispatchDoctorAuthChange } from "./doctorAuthEvents";

const API_BASE = import.meta.env.VITE_API_BASE ?? "http://localhost:8080";

// token helpers
export function saveDoctorToken(token: string) {
  localStorage.setItem("doctorToken", token);
  dispatchDoctorAuthChange({ token, action: 'login' });
}
export function getDoctorToken(): string | null {
  return localStorage.getItem("doctorToken");
}
export function clearDoctorToken() {
  localStorage.removeItem("doctorToken");
  dispatchDoctorAuthChange({ token: null, action: 'logout' });
}
export function isDoctorLoggedIn(): boolean {
  return !!getDoctorToken();
}

function doctorHeaders(): HeadersInit {
  const token = getDoctorToken();
  return token ? { Authorization: `Bearer ${token}` } : {};
}

// Auth flows
export async function requestDoctorOtp(mobile: string) {
  const res = await fetch(`${API_BASE}/api/auth/doctor/request-otp`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ mobile }),
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error((data as any)?.error || `OTP request failed (${res.status})`);
  return data;
}

export async function verifyDoctorOtp(mobile: string, code: string) {
  const res = await fetch(`${API_BASE}/api/auth/doctor/verify-otp`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ mobile, code }),
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error((data as any)?.error || `OTP verification failed (${res.status})`);
  const token = (data as any).token as string;
  if (!token) throw new Error("Login failed: no token returned");
  saveDoctorToken(token); // dispatches event
  return token;
}

// Doctor dashboard APIs (require Authorization header)
export async function fetchDoctorSummary() {
  const res = await fetch(`${API_BASE}/api/doctor/dashboard/summary`, {
    headers: { ...doctorHeaders() },
  });
  if (res.status === 401) throw new Error("Please login");
  if (!res.ok) throw new Error(`Dashboard fetch failed (${res.status})`);
  return res.json();
}

export async function fetchDoctorTodaySchedule() {
  const res = await fetch(`${API_BASE}/api/doctor/dashboard/today-schedule`, {
    headers: { ...doctorHeaders() },
  });
  if (res.status === 401) throw new Error("Please login");
  if (!res.ok) throw new Error(`Dashboard fetch failed (${res.status})`);
  return res.json();
}

// Booking (public by default; sends token if available so it links to the logged-in doctor)
export type AppointmentRequest = {
  clinicId: string;
  date: string;        // yyyy-MM-dd
  mobile: string;
  fullName: string;
  gender: string;
  dob: string;         // yyyy-MM-dd
  city: string;
  district: string;
  state: string;
};

export async function createAppointment(payload: AppointmentRequest) {
  const res = await fetch(`${API_BASE}/api/appointments`, {
    method: "POST",
    headers: { "Content-Type": "application/json", ...doctorHeaders() },
    body: JSON.stringify(payload),
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(`Booking failed (${res.status}) ${JSON.stringify(data)}`);
  return data; // expected to be { id: ... } or AppointmentResponse
}

// Example admin API (already correct)
export async function fetchAdminStats(token: string) {
  const res = await fetch(`${API_BASE}/api/admin/dashboard/stats`, {
    headers: { Authorization: `Bearer ${token}` },
  });
  const data = await res.json();
  if (!res.ok) throw new Error("Failed to fetch stats");
  return data;
}