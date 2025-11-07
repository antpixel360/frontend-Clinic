import React, { useEffect, useState } from 'react';
import { StatCard } from './StatCard';
import { SectionCard } from './SectionCard';
import { UpcomingAppointmentsList } from './UpcomingAppointmentList';
import { TodayScheduleList } from './TodayScheduleList';


interface TodayItem {
  id: number;
  patientName: string;
  time: string;
  durationMinutes: number;
  type: string;
  status: 'pending' | 'confirmed' | 'urgent' | 'followup' | 'new-patient';
}
interface UpcomingItem {
  id: number;
  name: string;
  dateText: string;
  status: 'pending' | 'confirmed';
  tags?: string[];
}

export const DoctorDashboard: React.FC = () => {
  const [today, setToday] = useState<TodayItem[]>([]);
  const [upcoming, setUpcoming] = useState<UpcomingItem[]>([]);
  const [activePatientsWeek, setActivePatientsWeek] = useState<number>(0);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    // Replace with real API calls
    (async () => {
      setLoading(true);
      // Simulated fetch result
      setToday([
        { id:1, patientName:'jayaprakash dash', time:'09:00:00', durationMinutes:30, type:'Consultation', status:'pending' },
        { id:2, patientName:'pk dash', time:'09:00:00', durationMinutes:30, type:'Consultation', status:'pending' },
      ]);
      setActivePatientsWeek(3);
      setUpcoming([]);
      setLoading(false);
    })();
  }, []);

  return (
    <div className="dashboard-grid">
      <div className="dashboard-grid__row">
        <StatCard
          title="Schedule Today"
          count={today.length}
          subtitle="Appointments scheduled for today"
        />
        <StatCard
          title="Active Patients (7d)"
          count={activePatientsWeek}
          subtitle="Unique patients in the upcoming week"
        />
      </div>

      <div className="dashboard-grid__row">
        <SectionCard
          title="Today's Schedule"
          subtext={`You have ${today.length} appointments today`}
        >
          {loading ? <div className="loading-spinner">Loading...</div>
                   : <TodayScheduleList items={today} />}
        </SectionCard>

        <SectionCard
          title="Upcoming Appointments"
          subtext="Next 7 days (excluding today)"
        >
          {loading ? <div className="loading-spinner">Loading...</div>
                   : <UpcomingAppointmentsList items={upcoming} />}
        </SectionCard>
      </div>
    </div>
  );
};