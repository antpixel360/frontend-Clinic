import React, { useEffect, useMemo, useState } from 'react';
import { StatCard } from './StatCard';
import { SectionCard } from './SectionCard';
import { UpcomingAppointmentsList } from './UpcomingAppointmentList';
import { TodayScheduleList, type TodayScheduleItem } from './TodayScheduleList';
import {
  fetchDoctorDashboardSummary,
  fetchDoctorTodayDetail,
  type DoctorDashboardSummary,
  type ScheduleItem
} from '../../lib/doctorDashboardApi';
import '../../styles/dashboard.css';
import RxOverlay from '../prescription/RxOverlay';
import { Link } from 'react-router-dom';

/* Types */
interface Location { id: string; name: string; }
interface LocationPatient { id: number | string; patientName: string; time?: string; reason?: string; }

/* Fallback location fetch */
async function fetchLocations(): Promise<Location[]> {
  try {
    const res = await fetch('/api/locations', { credentials: 'include' });
    if (!res.ok) throw new Error('Failed locations');
    return await res.json();
  } catch {
    return [
      { id: "loc-1", name: "Bhubaneswar." },
      { id: "loc-2", name: "Chandrasekharpur, Bhubaneswar" },
      { id: "loc-3", name: "Midnapore, West Bengal." },
      { id: "loc-4", name: "Balasore " },
      { id: "loc-5", name: "Angul, Odisha " },
      { id: "loc-6", name: "Keshiyari More Rail Gate, Belda, West Bengal." },
    ];
  }
}

function todayYMD(d = new Date()) {
  const y = d.getFullYear();
  const m = String(d.getMonth()+1).padStart(2,'0');
  const da = String(d.getDate()).padStart(2,'0');
  return `${y}-${m}-${da}`;
}

/** Legacy helper (kept to avoid breaking anything else that might rely on it within this file) */
async function fetchTodayPatientsForLocation(locationId: string, dateStr = todayYMD()): Promise<LocationPatient[]> {
  if (!locationId) return [];
  try {
    const url = `/api/appointments?date=${encodeURIComponent(dateStr)}&locationId=${encodeURIComponent(locationId)}`;
    const res = await fetch(url, { credentials: 'include' });
    if (!res.ok) throw new Error('Failed patients for location');
    const raw = await res.json();
    if (!Array.isArray(raw)) return [];
    return raw.map((r: any) => ({
      id: r.id,
      patientName: r.patientName || r.name || 'Unknown',
      time: r.time || r.appointmentTime || '',
      reason: r.reason || r.type || ''
    }));
  } catch { return []; }
}

/** New: generic fetch that supports (date) OR (location) OR (both) */
async function fetchPatientRecordsFiltered(params: { locationId?: string; date?: string }): Promise<LocationPatient[]> {
  const search = new URLSearchParams();
  if (params.date) search.set('date', params.date);
  if (params.locationId) search.set('locationId', params.locationId);
  // If no filters, return empty (UI prompts user)
  if ([...search.keys()].length === 0) return [];
  const url = `/api/appointments?${search.toString()}`;
  try {
    const res = await fetch(url, { credentials: 'include' });
    if (!res.ok) throw new Error('Failed to load patient records');
    const raw = await res.json();
    if (!Array.isArray(raw)) return [];
    return raw.map((r: any) => ({
      id: r.id,
      patientName: r.patientName || r.name || 'Unknown',
      time: r.time || r.appointmentTime || '',
      reason: r.reason || r.type || ''
    }));
  } catch (e) {
    return [];
  }
}

interface DoctorDashboardProps { token?: string; onLogout?: () => void; }
type Status = TodayScheduleItem['status'];
type UpcomingStatus = 'pending' | 'confirmed';
type UpcomingItemLocal = { id: number; name: string; dateText: string; status: UpcomingStatus; tags?: string[]; };

function normalizeStatus(s?: string): Status {
  if (!s) return 'neutral';
  const x = s.toLowerCase().replace(/_/g, '-');
  if (['pending','confirmed','urgent','followup','new-patient','completed'].includes(x)) return x as Status;
  if (x === 'newpatient' || x === 'new') return 'new-patient';
  return 'neutral';
}

function friendlyDoctorName(fullName?: string) {
  if (!fullName) return 'doctor';
  const parts = fullName.trim().split(/\s+/);
  return parts.slice(0,2).join(' ');
}

function formatDateLine(d = new Date()) {
  return new Intl.DateTimeFormat(undefined, { weekday:'long', month:'long', day:'numeric' }).format(d);
}

function extractTodaySegment(summary: DoctorDashboardSummary): any {
  return summary.todaySchedule ||
    (summary as any).scheduleToday ||
    (summary as any).today ||
    (summary as any).appointmentsToday ||
    (summary as any).daily ||
    {};
}

function extractTodayItems(summary: DoctorDashboardSummary): ScheduleItem[] {
  const seg = extractTodaySegment(summary);
  const items = (seg as any).items ||
    (seg as any).appointments ||
    (seg as any).list ||
    (seg as any).rows ||
    [];
  return Array.isArray(items) ? items : [];
}

function extractTotal(summary: DoctorDashboardSummary, itemLen: number): number {
  const seg = extractTodaySegment(summary);
  const total = (seg as any).totalToday ??
    (seg as any).total ??
    (seg as any).count ??
    (seg as any).size ?? 0;
  return Math.max(itemLen, Number(total) || 0);
}

function extractUpcoming(summary: DoctorDashboardSummary): ScheduleItem[] {
  const s: any = summary || {};
  const panel = s.patientsPanel || s.patients || s.upcomingPanel || {};
  const list = panel.upcoming || panel.items || panel.list || [];
  return Array.isArray(list) ? list : [];
}

/* Simple placeholder math for badges until API supplies breakdown */
function countUrgent(items: TodayScheduleItem[]) {
  return items.filter(i => i.status === 'urgent').length;
}

const DoctorDashboard: React.FC<DoctorDashboardProps> = ({ token, onLogout }) => {
  const [summary, setSummary] = useState<DoctorDashboardSummary | null>(null);
  const [loadingSummary, setLoadingSummary] = useState(true);
  const [loadingDetail, setLoadingDetail] = useState(false);
  const [err, setErr] = useState<string | null>(null);

  const [openRx, setOpenRx] = useState(false);
  const [activeId, setActiveId] = useState<number | null>(null);
  const [activeName, setActiveName] = useState<string>('Unknown');

  const [locations, setLocations] = useState<Location[]>([]);
  const [locLoading, setLocLoading] = useState(false);
  const [selectedLocationId, setSelectedLocationId] = useState<string>(''); // allow "All locations" via empty
  const [selectedDate, setSelectedDate] = useState<string>(todayYMD());      // default to today; can be cleared
  const [locPatients, setLocPatients] = useState<LocationPatient[]>([]);
  const [locErr, setLocErr] = useState<string | null>(null);

  const [activeTab, setActiveTab] = useState<'Schedule' | 'Patients' | 'Tasks' | 'Stats'>('Schedule');

  useEffect(() => {
    let mounted = true;
    (async () => {
      setLoadingSummary(true);
      setErr(null);
      try {
        const data = await fetchDoctorDashboardSummary();
        if (mounted) setSummary(data);
      } catch (e: any) {
        if (mounted) setErr(e.message || 'Failed to load summary');
      } finally {
        if (mounted) setLoadingSummary(false);
      }
    })();
    return () => { mounted = false; };
  }, [token]);

  useEffect(() => {
    let mounted = true;
    (async () => {
      try {
        const list = await fetchLocations();
        if (!mounted) return;
        setLocations(list);
        const saved = localStorage.getItem('doctor.selectedLocationId');
        // Initial: saved choice if still present, otherwise "All" (empty)
        const initial = (saved && list.some(l => l.id === saved)) ? saved : '';
        setSelectedLocationId(initial);
      } catch (e: any) {
        if (mounted) setLocErr(e.message || 'Failed to load locations');
      }
    })();
    return () => { mounted = false; };
  }, []);

  // Fetch records when either filter changes; if both empty -> show prompt
  useEffect(() => {
    let mounted = true;

    const hasLocation = !!selectedLocationId;
    const hasDate = !!selectedDate;

    if (!hasLocation && !hasDate) {
      setLocPatients([]);
      return;
    }

    setLocLoading(true);
    setLocErr(null);

    fetchPatientRecordsFiltered({
      locationId: hasLocation ? selectedLocationId : undefined,
      date: hasDate ? selectedDate : undefined
    })
      .then(data => { if (mounted) setLocPatients(data); })
      .catch(e => { if (mounted) setLocErr(e.message || 'Failed to load patient records'); })
      .finally(() => { if (mounted) setLocLoading(false); });

    return () => { mounted = false; };
  }, [selectedLocationId, selectedDate]);

  const rawTodayItems = useMemo(() => extractTodayItems(summary || {} as any), [summary]);
  const todayItems: TodayScheduleItem[] = useMemo(() => {
    return rawTodayItems.map((it: any) => ({
      id: Number(it.id),
      patientName: String(it.patientName ?? it.fullName ?? it.name ?? 'Unknown'),
      time: (it.appointmentTime || it.time || '').slice(0,8),
      durationMinutes: it.durationMinutes ?? it.duration ?? 30,
      type: it.visitType ?? it.type ?? 'Consultation',
      status: normalizeStatus(it.status)
    }));
  }, [rawTodayItems]);

  const totalToday = useMemo(() => extractTotal(summary || {} as any, todayItems.length), [summary, todayItems.length]);

  useEffect(() => {
    let mounted = true;
    if (!loadingSummary && totalToday > 0 && todayItems.length === 0) {
      (async () => {
        setLoadingDetail(true);
        try {
          const detail = await fetchDoctorTodayDetail();
          if (mounted && detail.length) {
            setSummary(s => {
              const seg = extractTodaySegment(s || {});
              return { ...(s || {}), todaySchedule: { ...seg, items: detail } };
            });
          } else if (mounted && !detail.length) {
            setErr(prev => prev || 'Backend reports count but no item list returned.');
          }
        } catch (e: any) {
          if (mounted) setErr(prev => prev ? prev + ' | Detail: ' + e.message : 'Detail fetch failed: ' + e.message);
        } finally {
          if (mounted) setLoadingDetail(false);
        }
      })();
    }
    return () => { mounted = false; };
  }, [loadingSummary, totalToday, todayItems.length]);

  const upcomingItems = useMemo(() => {
    const src = extractUpcoming(summary || {} as any);
    return src.map((it: any): UpcomingItemLocal => {
      let dateText = '';
      try {
        const t = (it.time || it.appointmentTime || '').slice(0,8) || '09:00:00';
        dateText = new Date(`${it.date || it.appointmentDate}T${t}`).toLocaleString(undefined, {
          weekday: 'short', month: 'short', day: 'numeric'
        });
      } catch {}
      const status: UpcomingStatus = normalizeStatus(it.status) === 'confirmed' ? 'confirmed' : 'pending';
      return { id: Number(it.id), name: String(it.patientName ?? it.fullName ?? it.name ?? 'Unknown'), dateText, status, tags: [] };
    });
  }, [summary]);

  const activeWeek =
    (summary?.patientsPanel?.activePatientsThisWeek) ??
    (summary as any)?.patients?.activePatientsThisWeek ??
    0;

  const displayName = friendlyDoctorName(
    summary?.greeting?.doctorName || (summary as any)?.greetingInfo?.doctorName || 'Doctor'
  );
  const dateLine = formatDateLine();

  function openPrescription(id: number) {
    const row = todayItems.find(r => r.id === id);
    setActiveId(id);
    setActiveName(row?.patientName || 'Unknown');
    setOpenRx(true);
  }
  function closePrescription() {
    setOpenRx(false);
    setActiveId(null);
  }

  function changeLocation(e: React.ChangeEvent<HTMLSelectElement>) {
    const id = e.target.value;
    setSelectedLocationId(id);
    localStorage.setItem('doctor.selectedLocationId', id);
  }
  function changeDate(e: React.ChangeEvent<HTMLInputElement>) {
    setSelectedDate(e.target.value);
  }
  function resetFilters() {
    setSelectedLocationId('');
    setSelectedDate(todayYMD());
    localStorage.removeItem('doctor.selectedLocationId');
  }

  const stillLoading = loadingSummary || loadingDetail;
  const selectedLocationName = selectedLocationId
    ? (locations.find(l => l.id === selectedLocationId)?.name || 'Selected Location')
    : 'All locations';
  const subtextFilters = `Filters: ${selectedLocationName} • ${selectedDate ? new Date(selectedDate).toLocaleDateString() : 'All dates'}`;
  const urgentCount = countUrgent(todayItems);

  return (
    <div className="doctor-page">
      <header className="dd-header">
        <div className="dd-header__left">
          <h1 className="dd-header__title">Welcome back, {displayName}</h1>
          <div className="dd-header__date">{dateLine}</div>
          {!err && <p className="dd-header__hint">Here’s what’s happening with your patients today.</p>}
          {err && <div className="dd-header__error">{err}</div>}
        </div>
        <div className="dd-header__actions">
          {/* NEW Analytics button */}
          <Link
    to="/doctor/analytics"
    target="_blank"
    rel="noopener noreferrer"
    className="dd-analytics-btn"
  >
    Analytics
  </Link>
           
        {onLogout && !openRx && (
          <button onClick={onLogout} className="dd-logout-btn" data-role="logout">
            Logout
          </button>
        )}
</div>
     
      </header>

      <div className="dd-grid">
        {/* Upgraded Stat Cards Row (4 cards) */}
        <div className="dd-grid__row dd-grid__row--stats">
          <StatCard
            title="Appointments"
            count={totalToday}
            subtitle="Today’s consultations"
            icon="Ap"
            badgeText={urgentCount > 0 ? `${urgentCount} urgent` : undefined}
            linkText="View Schedule"
            linkHref="#schedule"
            accent="blue"
            loading={stillLoading}
          />
          <StatCard
            title="Pending Reports"
            count={(summary as any)?.pendingReportsCount ?? 0}
            subtitle="Lab results awaiting review"
            icon="Rp"
            badgeText="2 ready"
            linkText="Review Reports"
            linkHref="#reports"
            accent="teal"
            loading={stillLoading}
          />
          <StatCard
            title="Active Patients"
            count={activeWeek}
            subtitle="Total patient count this week"
            icon="Pt"
            badgeText="8 new"
            linkText="Patient Records"
            linkHref="#patients"
            accent="amber"
            loading={stillLoading}
          />
          <StatCard
            title="Pending Tasks"
            count={(summary as any)?.pendingTasksCount ?? 0}
            subtitle="Tasks requiring attention"
            icon="Tk"
            badgeText="2 high priority"
            linkText="View Tasks"
            linkHref="#tasks"
            accent="rose"
            loading={stillLoading}
          />
        </div>

        {/* Tab Strip */}
        <div className="dd-tabs" role="tablist">
          {(['Schedule','Patients','Tasks','Stats'] as const).map(tab => (
            <button
              key={tab}
              role="tab"
              aria-selected={activeTab === tab}
              className={['dd-tab', activeTab === tab ? 'dd-tab--active' : ''].join(' ')}
              onClick={() => setActiveTab(tab)}
            >
              {tab}
            </button>
          ))}
        </div>

        {/* Panels for active tab */}
        {activeTab === 'Schedule' && (
          <div className="dd-panels">
            <SectionCard
              title="Today's Schedule"
              subtext={`You have ${totalToday} appointment${totalToday === 1 ? '' : 's'} today`}
            >
              {stillLoading ? (
                <div className="dd-loading">Loading…</div>
              ) : todayItems.length > 0 ? (
                <TodayScheduleList items={todayItems} onOpenPrescription={openPrescription} />
              ) : totalToday > 0 ? (
                <div className="dd-empty">
                  Count reported ({totalToday}) but no item details returned.
                </div>
              ) : (
                <div className="dd-empty">No appointments scheduled today.</div>
              )}
            </SectionCard>

            <SectionCard
              title="Upcoming Appointments"
              subtext="Your upcoming appointments for the week"
            >
              {loadingSummary ? (
                <div className="dd-loading">Loading…</div>
              ) : upcomingItems.length > 0 ? (
                <UpcomingAppointmentsList items={upcomingItems} />
              ) : (
                <div className="dd-empty">No upcoming appointments.</div>
              )}
            </SectionCard>
          </div>
        )}

        {activeTab === 'Patients' && (
          <div className="dd-panels">
            <SectionCard title="Patients" subtext="(Placeholder – wire later)">
              <div className="dd-empty">Patients panel coming soon.</div>
            </SectionCard>
            <SectionCard title="Recent Activity" subtext="(Placeholder)">
              <div className="dd-empty">Add patient metrics here.</div>
            </SectionCard>
          </div>
        )}

        {activeTab === 'Tasks' && (
          <div className="dd-panels">
            <SectionCard title="Pending Tasks" subtext="(Placeholder)">
              <div className="dd-empty">Tasks panel coming soon.</div>
            </SectionCard>
            <SectionCard title="Completed Tasks" subtext="(Placeholder)">
              <div className="dd-empty">Completed tasks panel coming soon.</div>
            </SectionCard>
          </div>
        )}

        {activeTab === 'Stats' && (
          <div className="dd-panels">
            <SectionCard title="Weekly Stats" subtext="(Placeholder)">
              <div className="dd-empty">Stats panel coming soon.</div>
            </SectionCard>
            <SectionCard title="Trends" subtext="(Placeholder)">
              <div className="dd-empty">Trends visualization placeholder.</div>
            </SectionCard>
          </div>
        )}

        {/* Patient Records (Location and/or Date) */}
        <div className="dd-grid__row">
          <SectionCard
            title="Patient Records"
            subtext={subtextFilters}
          >
            <div className="dd-location-bar">
              {/* Location filter */}
              <label htmlFor="locationSelect" className="dd-location-label">
                Location
              </label>
              <select
                id="locationSelect"
                className="dd-location-select"
                value={selectedLocationId}
                onChange={changeLocation}
              >
                <option value="">All locations</option>
                {locations.map(loc => (
                  <option key={loc.id} value={loc.id}>{loc.name}</option>
                ))}
              </select>

              {/* Date filter */}
              <label htmlFor="dateSelect" className="dd-location-label">
                Date
              </label>
              <input
                id="dateSelect"
                type="date"
                className="dd-location-select"
                value={selectedDate}
                onChange={changeDate}
              />

              {/* Reset */}
              {(selectedLocationId || selectedDate) && (
                <button
                  type="button"
                  className="dd-filter-reset"
                  onClick={resetFilters}
                  aria-label="Reset filters"
                  title="Reset filters"
                >
                  Reset
                </button>
              )}
            </div>

            {locErr && <div className="dd-header__error" role="alert">{locErr}</div>}
            {locLoading && <div className="dd-loading">Loading records…</div>}

            {!locLoading && !locErr && locPatients.length === 0 && (selectedLocationId || selectedDate) && (
              <div className="dd-empty">No records found for the selected filters.</div>
            )}

            {!locLoading && !locErr && !selectedLocationId && !selectedDate && (
              <div className="dd-empty">Select a location or a date to view records.</div>
            )}

            {!locLoading && !locErr && locPatients.length > 0 && (
              <div className="schedule-list">
                {locPatients.map(p => {
                  const initials = (p.patientName || 'U')
                    .split(/\s+/)
                    .slice(0,2)
                    .map(part => part[0]?.toUpperCase() || '')
                    .join('');
                  return (
                    <div key={p.id} className="schedule-row">
                      <div className="schedule-row__avatar" aria-hidden="true">
                        {initials || 'U'}
                      </div>
                      <div className="schedule-row__info">
                        <div className="schedule-row__name">{p.patientName}</div>
                        <div className="schedule-row__meta">
                          {p.time && <span>{p.time}</span>}
                          {p.reason && <span>{p.reason}</span>}
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </SectionCard>
        </div>
      </div>

      <RxOverlay
        open={openRx && activeId !== null}
        onClose={closePrescription}
        appointmentId={activeId ?? 0}
        patientName={activeName}
        initialWeight={undefined}
        initialBloodPressure={undefined}
      />
    </div>
  );
};

export default DoctorDashboard;