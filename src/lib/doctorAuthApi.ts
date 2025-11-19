import { dispatchDoctorAuthChange } from "./doctorAuthEvents";

const API_BASE = import.meta.env.VITE_API_BASE ?? "http://localhost:8080";

/* =========================
   Types
   ========================= */
export interface OtpRequestResponse {
  success?: boolean;
  // add fields your backend returns (e.g., message, requestId)
  [key: string]: unknown;
}

export interface OtpVerifyResponse {
  token: string;
  // maybe: doctorId?: string;
  [key: string]: unknown;
}

export interface DoctorSummary {
  // shape depends on backend; placeholder
  name?: string;
  todayAppointments?: number;
  [key: string]: unknown;
}

export interface DoctorScheduleEntry {
  time: string;
  patientName?: string;
  [key: string]: unknown;
}

export interface AppointmentCreated {
  id?: string;
  [key: string]: unknown;
}

export type AppointmentRequest = {
  clinicId: string;
  date: string;  // yyyy-MM-dd
  mobile: string;
  fullName: string;
  gender: string;
  dob: string;   // yyyy-MM-dd
  city: string;
  district: string;
  state: string;
};

/* =========================
   Token helpers
   ========================= */
export function saveDoctorToken(token: string) {
  localStorage.setItem("doctorToken", token);
  dispatchDoctorAuthChange({ token, action: "login" });
}

export function getDoctorToken(): string | null {
  return localStorage.getItem("doctorToken");
}

export function clearDoctorToken() {
  localStorage.removeItem("doctorToken");
  dispatchDoctorAuthChange({ token: null, action: "logout" });
}

export function isDoctorLoggedIn(): boolean {
  return !!getDoctorToken();
}

function doctorHeaders(): HeadersInit {
  const token = getDoctorToken();
  return token ? { Authorization: `Bearer ${token}` } : {};
}

/* =========================
   Internal fetch helper
   ========================= */
async function jsonFetch<T = any>(
  input: RequestInfo | URL,
  init?: RequestInit,
  errorContext?: string
): Promise<T> {
  let res: Response;
  try {
    res = await fetch(input, init);
  } catch (networkErr: any) {
    throw new Error(`${errorContext || "Request"} network error: ${networkErr?.message || networkErr}`);
  }

  let data: any;
  try {
    // attempt JSON; if not JSON, keep undefined
    data = await res.json();
  } catch {
    data = undefined;
  }

  if (!res.ok) {
    const detail = typeof data === "object" && data ? (data.error || JSON.stringify(data)) : res.statusText;
    throw new Error(
      `${errorContext || "Request"} failed (${res.status}): ${detail}`
    );
  }
  return data as T;
}

/* =========================
   Auth flows
   ========================= */
export async function requestDoctorOtp(mobile: string): Promise<OtpRequestResponse> {
  return jsonFetch<OtpRequestResponse>(
    `${API_BASE}/api/auth/doctor/request-otp`,
    {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ mobile }),
    },
    "OTP request"
  );
}

export async function verifyDoctorOtp(mobile: string, code: string): Promise<string> {
  const data = await jsonFetch<OtpVerifyResponse>(
    `${API_BASE}/api/auth/doctor/verify-otp`,
    {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ mobile, code }),
    },
    "OTP verification"
  );
  const token = data.token;
  if (!token) throw new Error("Login failed: no token returned");
  saveDoctorToken(token);
  return token;
}

/* =========================
   Doctor dashboard APIs
   ========================= */
export async function fetchDoctorSummary(): Promise<DoctorSummary> {
  try {
    return await jsonFetch<DoctorSummary>(
      `${API_BASE}/api/doctor/dashboard/summary`,
      { headers: { ...doctorHeaders() } },
      "Dashboard summary"
    );
  } catch (e: any) {
    if (/401/.test(e.message)) throw new Error("Please login");
    throw e;
  }
}

export async function fetchDoctorTodaySchedule(): Promise<DoctorScheduleEntry[] | any> {
  try {
    return await jsonFetch(
      `${API_BASE}/api/doctor/dashboard/today-schedule`,
      { headers: { ...doctorHeaders() } },
      "Today schedule"
    );
  } catch (e: any) {
    if (/401/.test(e.message)) throw new Error("Please login");
    throw e;
  }
}

/* =========================
   Booking
   ========================= */
export async function createAppointment(payload: AppointmentRequest): Promise<AppointmentCreated> {
  return jsonFetch<AppointmentCreated>(
    `${API_BASE}/api/appointments`,
    {
      method: "POST",
      headers: { "Content-Type": "application/json", ...doctorHeaders() },
      body: JSON.stringify(payload),
    },
    "Booking"
  );
}

/* =========================
   Admin example
   ========================= */
export async function fetchAdminStats(token: string) {
  return jsonFetch<any>(
    `${API_BASE}/api/admin/dashboard/stats`,
    {
      headers: { Authorization: `Bearer ${token}` },
    },
    "Admin stats"
  );
}