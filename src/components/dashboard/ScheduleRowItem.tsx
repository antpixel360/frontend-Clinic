import React from 'react';
import { Badge } from './Badge';

interface ScheduleRowItemProps {
  id: number;
  name: string;
  time: string;
  durationMinutes: number;
  type: string;
  status: 'pending' | 'confirmed' | 'urgent' | 'followup' | 'new-patient' | 'completed' | 'neutral';
  onView?: (id: number) => void;
}

export const ScheduleRowItem: React.FC<ScheduleRowItemProps> = ({
  id, name, time, durationMinutes, type, status, onView
}) => {
  const displayTime = time.slice(0, 5); // "HH:mm"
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
        <button
          className="btn-view"
          onClick={() => onView?.(id)}
        >
          View
        </button>
      </div>
    </div>
  );
};