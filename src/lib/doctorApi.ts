// Utility: local date label (no UTC shift issues)
export function todayLabel(): string {
  const d = new Date();
  const yyyy = d.getFullYear();
  const mm = String(d.getMonth() + 1).padStart(2, "0");
  const dd = String(d.getDate()).padStart(2, "0");
  return `${yyyy}-${mm}-${dd}`;
}

// Raw server DTO for a location (clinic) from /api/doctor/dashboard/today-locations
export type TodayLocationServer = {
  clinicId: string;
  clinicName: string;
  location: string;
};

// Normalized location type for UI
export type Location = {
  id: string;          // clinicId
  name: string;        // clinicName
  location: string;    // physical location (display if needed)
};

// Raw server appointment item
export type AppointmentListItemServer = {
  id: number;
  appointmentDate: string;    // "YYYY-MM-DD"
  appointmentTime: string;    // "HH:mm:ss" or "HH:mm"
  durationMinutes: number;
  status: string;
  visitType: string;
  fullName: string;
  mobile: string;
  clinicId: string;
  clinic: string;
  location: string;
};

// Patient shape consumed by the component
export type Patient = {
  id: number;
  name: string;
  time: string;
  reason?: string;
  status?: string;
  mobile?: string;
};

function authHeaders(): HeadersInit {
  const token = localStorage.getItem("doctorToken");
  return token ? { Authorization: `Bearer ${token}` } : {};
}

function formatTime(t: string | undefined): string {
  if (!t) return "";
  // Expect "HH:mm:ss" or "HH:mm"
  const parts = t.split(":");
  if (parts.length >= 2) {
    return `${parts[0]}:${parts[1]}`;
  }
  return t;
}

// Fetch active clinics for today
export async function getLocations(): Promise<Location[]> {
  const res = await fetch("/api/doctor/dashboard/today-locations", {
    headers: {
      ...authHeaders()
    }
  });
  if (!res.ok) {
    throw new Error(`today-locations failed (${res.status})`);
  }
  const data = await res.json() as {
    date: string;
    count: number;
    locations: TodayLocationServer[];
  };

  return (data.locations || []).map(l => ({
    id: l.clinicId,
    name: l.clinicName,
    location: l.location
  }));
}

// Fetch today’s patients by clinicId (NOT location name)
export async function getTodayPatientsByLocation(clinicId: string): Promise<Patient[]> {
  const url = `/api/doctor/dashboard/today-appointments?clinicId=${encodeURIComponent(clinicId)}`;
  const res = await fetch(url, {
    headers: {
      ...authHeaders()
    }
  });
  if (!res.ok) {
    throw new Error(`today-appointments failed (${res.status})`);
  }
  const arr = await res.json() as AppointmentListItemServer[];
  if (!Array.isArray(arr)) return [];
  return arr.map(a => ({
    id: a.id,
    name: a.fullName,
    time: formatTime(a.appointmentTime),
    reason: a.visitType,
    status: a.status,
    mobile: a.mobile
  }));
}

// NEW: mark appointment completed after print
export async function completeAppointmentOnPrint(appointmentId: number): Promise<"changed" | "noop" | "notfound" | "forbidden"> {
  const res = await fetch(`/api/appointments/${appointmentId}/complete-on-print`, {
    method: "PATCH",
    headers: {
      ...authHeaders()
    }
  });

  switch (res.status) {
    case 204: return "changed";   // pending -> completed
    case 409: return "noop";      // already not pending
    case 404: return "notfound";  // id missing
    case 401:
    case 403: return "forbidden"; // auth/role issue
    default:
      throw new Error(`complete-on-print failed (${res.status})`);
  }
}