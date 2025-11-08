// Minimal, reliable dashboard API helpers with timeout + tolerant parsing.

export type ScheduleItem = {
  id: number;
  patientName: string;
  patientMobile?: string;
  date?: string;            // ISO (YYYY-MM-DD)
  time?: string;            // HH:mm:ss | HH:mm
  durationMinutes?: number;
  type?: string;
  status?: string;
};

export type DoctorDashboardSummary = Record<string, any>;

function headers(): HeadersInit {
  const t = localStorage.getItem('doctorToken');
  return t && t.split('.').length === 3 ? { Authorization: `Bearer ${t}` } : {};
}

const TIMEOUT_MS = 12000;

async function fetchWithTimeout(url: string, init: RequestInit = {}, timeoutMs = TIMEOUT_MS) {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);
  const start = performance.now();
  try {
    const res = await fetch(url, { ...init, signal: controller.signal });
    const ms = Math.round(performance.now() - start);
    console.log('[dashApi] %s -> %s (%d ms)', url, res.status, ms);
    return res;
  } catch (e: any) {
    if (e?.name === 'AbortError') throw new Error('Timeout: backend not responding');
    throw new Error(e?.message || 'Network error');
  } finally {
    clearTimeout(timer);
  }
}

export async function fetchDoctorDashboardSummary(): Promise<DoctorDashboardSummary> {
  const res = await fetchWithTimeout('/api/doctor/dashboard/summary', { headers: headers() });
  const txt = await res.text();
  if (!res.ok) throw new Error(`Summary failed (${res.status}) ${txt}`);
  try {
    const json = JSON.parse(txt);
    console.log('[dashApi] summary keys:', Object.keys(json || {}));
    return json;
  } catch {
    throw new Error('Invalid JSON from summary: ' + txt.slice(0, 200));
  }
}

export async function fetchDoctorTodayDetail(): Promise<ScheduleItem[]> {
  const res = await fetchWithTimeout('/api/doctor/dashboard/today-schedule', { headers: headers() });
  const txt = await res.text();
  if (!res.ok) throw new Error(`Today detail failed (${res.status}) ${txt}`);
  let data: any;
  try { data = JSON.parse(txt); } catch { throw new Error('Invalid JSON from today detail: ' + txt.slice(0, 200)); }
  const items = data.items || data.appointments || data.list || data.rows || [];
  return Array.isArray(items) ? items as ScheduleItem[] : [];
}