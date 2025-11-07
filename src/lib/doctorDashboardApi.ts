// Doctor dashboard API helpers. Works with a Vite dev proxy: "/api" -> http://localhost:8080
// Each function expects a JWT token (Bearer) from doctor OTP login.

export type ScheduleItem = {
  id: number;
  patientName: string;
  patientMobile: string;
  date: string;            // ISO date (YYYY-MM-DD)
  time: string;            // HH:mm:ss or HH:mm depending on backend
  durationMinutes: number;
  type: string;
  status: string;
};

export type DoctorGreetingResponse = {
  doctorId: number;
  doctorName: string;
};

export type TodayScheduleResponse = {
  totalToday: number;
  items: ScheduleItem[];
};

export type PatientsPanelResponse = {
  activePatientsThisWeek: number;
  upcoming: ScheduleItem[];
};

export type DoctorDashboardSummary = {
  greeting: DoctorGreetingResponse;
  todaySchedule: TodayScheduleResponse;
  patientsPanel: PatientsPanelResponse;
};

function authHeaders(token: string): HeadersInit {
  return { Authorization: `Bearer ${token}` };
}

function doctorHeaders(): HeadersInit {
  const token = localStorage.getItem('doctorToken'); // adjust key if different
  return token && token.split('.').length === 3 ? { Authorization: `Bearer ${token}` } : {};
}

export async function fetchDoctorDashboardSummary() {
  const res = await fetch('/api/doctor/dashboard/summary', { headers: doctorHeaders() });
  if (!res.ok) throw new Error(`Dashboard fetch failed (${res.status})`);
  return res.json();
}

export async function fetchDoctorTodaySchedule() {
  const res = await fetch('/api/doctor/dashboard/today-schedule', { headers: doctorHeaders() });
  if (!res.ok) throw new Error(`Dashboard fetch failed (${res.status})`);
  return res.json();
}

export async function fetchPatientsPanel(token: string): Promise<PatientsPanelResponse> {
  const res = await fetch(`/api/doctor/dashboard/patients-panel`, {
    headers: authHeaders(token),
  });
  if (!res.ok) throw new Error(`Patients fetch failed (${res.status})`);
  return res.json();
}