import React from 'react';
import { Badge } from './Badge';


interface ScheduleRowItemProps {
  name: string;
  time: string; // "09:00:00"
  durationMinutes: number;
  type: string;
  status: 'pending' | 'confirmed' | 'urgent' | 'followup' | 'new-patient';
  onView?: () => void;
}

export const ScheduleRowItem: React.FC<ScheduleRowItemProps> = ({
  name, time, durationMinutes, type, status, onView
}) => {
  const displayTime = time.slice(0,5); // "09:00"
  return (
    <div className="schedule-row">
      <div className="schedule-row__info">
        <div className="schedule-row__name">{name}</div>
        <div className="schedule-row__meta">
          <span>{displayTime}</span>
          <span>&bull; {durationMinutes} min</span>
          <span>&bull; {type}</span>
        </div>
      </div>
      <div className="schedule-row__actions">
        <Badge variant={status}>{status}</Badge>
        <button className="btn-view" onClick={onView}>View</button>
      </div>
    </div>
  );
};