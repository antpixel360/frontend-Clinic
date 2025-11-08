import React from 'react';
import { UpcomingRowItem } from './UpcomingRowItem';

export type UpcomingItem = {
  id: number;
  name: string;
  dateText: string;
  status: 'pending' | 'confirmed';
  tags?: string[];
};

export const UpcomingAppointmentsList: React.FC<{ items: UpcomingItem[] }> = ({ items }) => {
  if (!items || items.length === 0) {
    return <div className="upcoming-empty">No upcoming appointments.</div>;
  }
  return (
    <div className="upcoming-list">
      {items.map(u => (
        <UpcomingRowItem
          key={u.id}
          name={u.name}
          dateText={u.dateText}
          status={u.status}
          tags={u.tags}
        />
      ))}
    </div>
  );
};