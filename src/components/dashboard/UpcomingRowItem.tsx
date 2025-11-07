import React from 'react';
import { Badge } from './Badge';


interface UpcomingRowItemProps {
  name: string;
  dateText: string; // formatted
  status: 'pending' | 'confirmed';
  tags?: string[]; // e.g. ["Follow-up","New Patient"]
  onView?: () => void;
}

export const UpcomingRowItem: React.FC<UpcomingRowItemProps> = ({
  name, dateText, status, tags = [], onView
}) => {
  return (
    <div className="upcoming-row">
      <div className="upcoming-row__main">
        <div className="upcoming-row__name">{name}</div>
        <div className="upcoming-row__date">{dateText}</div>
      </div>
      <div className="upcoming-row__chips">
        <Badge variant={status}>{status}</Badge>
        {tags.map(t => (
          <Badge key={t} variant="neutral">{t}</Badge>
        ))}
        <button className="btn-view" onClick={onView}>View</button>
      </div>
    </div>
  );
};