import React, { useEffect, useMemo, useState } from 'react';
import { StatCard } from './StatCard';
import { SectionCard } from './SectionCard';
import { UpcomingAppointmentsList } from './UpcomingAppointmentList';
import { TodayScheduleList, type TodayScheduleItem } from './TodayScheduleList';
import PrescriptionModal from '../prescription/PrescriptionModal';
import {
  fetchDoctorDashboardSummary,
  fetchDoctorTodayDetail,
  type DoctorDashboardSummary,
  type ScheduleItem
} from '../../lib/doctorDashboardApi';

interface DoctorDashboardProps {
  token?: string;
  onLogout?: () => void;
}

type Status = TodayScheduleItem['status'];
type UpcomingStatus = 'pending' | 'confirmed';
type UpcomingItemLocal = {
  id: number;
  name: string;
  dateText: string;
  status: UpcomingStatus;
  tags?: string[];
};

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
  return parts.slice(0,2).join('').toLowerCase();
}

function formatDateLine(d = new Date()) {
  return new Intl.DateTimeFormat(undefined, { weekday:'long', month:'long', day:'numeric' }).format(d);
}

function extractTodaySegment(summary: DoctorDashboardSummary): any {
  return summary.todaySchedule ||
         summary.scheduleToday ||
         summary.today ||
         summary.appointmentsToday ||
         summary.daily ||
         {};
}

function extractTodayItems(summary: DoctorDashboardSummary): ScheduleItem[] {
  const seg = extractTodaySegment(summary);
  const items =
    (seg as any).items ||
    (seg as any).appointments ||
    (seg as any).list ||
    (seg as any).rows ||
    [];
  return Array.isArray(items) ? items : [];
}

function extractTotal(summary: DoctorDashboardSummary, itemLen: number): number {
  const seg = extractTodaySegment(summary);
  const total =
    (seg as any).totalToday ??
    (seg as any).total ??
    (seg as any).count ??
    (seg as any).size ??
    0;
  return Math.max(itemLen, Number(total) || 0);
}

function extractUpcoming(summary: DoctorDashboardSummary): ScheduleItem[] {
  // Cast to any so we can probe alternative keys without TS errors
  const s: any = summary || {};
  const panel = s.patientsPanel || s.patients || s.upcomingPanel || {};
  const list = panel.upcoming || panel.items || panel.list || [];
  return Array.isArray(list) ? list : [];
}

export const DoctorDashboard: React.FC<DoctorDashboardProps> = ({ token, onLogout }) => {
  const [summary, setSummary] = useState<DoctorDashboardSummary | null>(null);
  const [loadingSummary, setLoadingSummary] = useState(true);
  const [loadingDetail, setLoadingDetail] = useState(false);
  const [err, setErr] = useState<string | null>(null);
  const [debugOpen, setDebugOpen] = useState(false);

  // Prescription state
  const [openRx, setOpenRx] = useState(false);
  const [activeId, setActiveId] = useState<number | null>(null);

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

  const rawTodayItems = useMemo(
    () => extractTodayItems(summary || {} as any),
    [summary]
  );

  const todayItems: TodayScheduleItem[] = useMemo(() => {
    return rawTodayItems.map((it: any) => ({
      id: Number(it.id),
      patientName: String(it.patientName ?? it.name ?? 'Unknown'),
      time: (it.time || '').slice(0,8),
      durationMinutes: it.durationMinutes ?? it.duration ?? 30,
      type: it.type || 'Consultation',
      status: normalizeStatus(it.status)
    }));
  }, [rawTodayItems]);

  const totalToday = useMemo(
    () => extractTotal(summary || {} as any, todayItems.length),
    [summary, todayItems.length]
  );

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
              return {
                ...(s || {}),
                todaySchedule: {
                  ...seg,
                  items: detail
                }
              };
            });
          } else if (mounted && !detail.length) {
            setErr(prev => prev || 'Backend reports count but no item list returned.');
          }
        } catch (e: any) {
          if (mounted) setErr(prev => prev
            ? prev + ' | Detail: ' + e.message
            : 'Detail fetch failed: ' + e.message);
        } finally {
          if (mounted) setLoadingDetail(false);
        }
      })();
    }
    return () => { mounted = false; };
  }, [loadingSummary, totalToday, todayItems.length]);

  const upcomingItems: UpcomingItemLocal[] = useMemo(() => {
    const src = extractUpcoming(summary || {} as any);
    return src.map((it: any): UpcomingItemLocal => {
      let dateText = '';
      try {
        const t = (it.time || '').slice(0,8) || '09:00:00';
        dateText = new Date(`${it.date}T${t}`).toLocaleString(undefined, {
          weekday: 'short', month: 'short', day: 'numeric'
        });
      } catch {}
      const status: UpcomingStatus =
        normalizeStatus(it.status) === 'confirmed' ? 'confirmed' : 'pending';
      return {
        id: Number(it.id),
        name: String(it.patientName ?? it.name ?? 'Unknown'),
        dateText,
        status,
        tags: [] as string[]
      };
    });
  }, [summary]);

  const activeWeek =
    (summary?.patientsPanel?.activePatientsThisWeek) ??
    (summary as any)?.patients?.activePatientsThisWeek ??
    0;

  const doctorNameRaw =
    summary?.greeting?.doctorName ||
    (summary as any)?.greetingInfo?.doctorName ||
    'Doctor';
  const displayName = friendlyDoctorName(doctorNameRaw);
  const dateLine = formatDateLine();

  function openPrescription(id: number) {
    setActiveId(id);
    setOpenRx(true);
  }
  function closePrescription() {
    setOpenRx(false);
    setActiveId(null);
  }

  const stillLoading = loadingSummary || loadingDetail;

  return (
    <div className="doctor-theme doctor-page">
      <header className="dashboard-header" style={{ position:'relative' }}>
        <h1 className="dashboard-header__title">Welcome back, {displayName}</h1>
        <div className="dashboard-header__date">{dateLine}</div>
        {!err && (
          <p className="dashboard-header__hint">
            Your dashboard shows today’s schedule and the next 7 days.
          </p>
        )}
        {err && <div className="dashboard-header__error">{err}</div>}
        <button
          onClick={() => setDebugOpen(d => !d)}
          style={{
            position:'absolute', top:0, left:0,
            fontSize:10, padding:'4px 8px',
            background:'#2a2f35', color:'#cde9ff',
            border:'1px solid #3b424a', borderRadius:6, cursor:'pointer'
          }}
        >
          {debugOpen ? 'Hide API' : 'Show API'}
        </button>
        {onLogout && (
          <button
            onClick={onLogout}
            className="btn-view alt"
            style={{ position:'absolute', top:0, right:0 }}
          >
            Logout
          </button>
        )}
        {debugOpen && (
          <pre style={{
            marginTop:8, maxHeight:240, overflow:'auto',
            background:'#0f1316', color:'#d3e3f0', padding:8,
            borderRadius:6, border:'1px solid #28303a', fontSize:11
          }}>
            {JSON.stringify(summary, null, 2)}
          </pre>
        )}
      </header>

      <div className="dashboard-grid">
        <div className="dashboard-grid__row">
          <StatCard
            title="Schedule Today"
            count={totalToday}
            subtitle="Appointments scheduled for today"
          />
          <StatCard
            title="Active Patients (7d)"
            count={activeWeek}
            subtitle="Unique patients in the upcoming week"
          />
        </div>

        <div className="dashboard-grid__row">
          <SectionCard
            title="Today's Schedule"
            subtext={`You have ${totalToday} appointment${totalToday === 1 ? '' : 's'} today`}
          >
            {stillLoading ? (
              <div className="loading-spinner">Loading…</div>
            ) : todayItems.length > 0 ? (
              <TodayScheduleList items={todayItems} onOpenPrescription={openPrescription} />
            ) : totalToday > 0 ? (
              <div className="schedule-empty">
                Count reported ({totalToday}) but no item details returned.
              </div>
            ) : (
              <div className="schedule-empty">No appointments scheduled today.</div>
            )}
          </SectionCard>

          <SectionCard
            title="Upcoming Appointments"
            subtext="Next 7 days (excluding today)"
          >
            {loadingSummary ? (
              <div className="loading-spinner">Loading…</div>
            ) : upcomingItems.length > 0 ? (
              <UpcomingAppointmentsList items={upcomingItems} />
            ) : (
              <div className="upcoming-empty">No upcoming appointments.</div>
            )}
          </SectionCard>
        </div>
      </div>

      <PrescriptionModal
        open={openRx}
        onClose={closePrescription}
        appointmentId={activeId ?? 0}
        patientName={todayItems.find(i => i.id === activeId)?.patientName || 'Unknown'}
        onComplete={() => {}}
        existing={undefined}
        loading={false}
        error={null}
      />
    </div>
  );
};