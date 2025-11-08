import React from 'react';
import { ScheduleRowItem } from './ScheduleRowItem';

type Status = 'pending' | 'confirmed' | 'urgent' | 'followup' | 'new-patient' | 'completed' | 'neutral';

export interface TodayScheduleItem {
  id: number;
  patientName: string;
  time: string;           // HH:mm:ss
  durationMinutes: number;
  type: string;
  status: Status;
}

interface Props {
  items: TodayScheduleItem[];
  onOpenPrescription: (id: number) => void;
}

export const TodayScheduleList: React.FC<Props> = ({ items, onOpenPrescription }) => {
  if (!items || items.length === 0) {
    return <div className="schedule-empty">No appointments scheduled today.</div>;
  }

  return (
    <div className="schedule-list">
      {items.map((it) => (
        <ScheduleRowItem
          key={it.id}
          id={it.id}
          name={it.patientName}
          time={it.time}
          durationMinutes={it.durationMinutes}
          type={it.type}
          status={it.status}
          onView={onOpenPrescription}
        />
      ))}
    </div>
  );
};