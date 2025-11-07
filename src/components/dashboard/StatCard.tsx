import React from 'react';
import clsx from 'clsx';

interface StatCardProps {
  title: string;
  count: number | string;
  subtitle?: string;
  icon?: React.ReactNode;
  onClickIcon?: () => void;
}

export const StatCard: React.FC<StatCardProps> = ({ title, count, subtitle, icon, onClickIcon }) => {
  return (
    <div className="stat-card">
      <div className="stat-card__head">
        <h3 className="stat-card__title">{title}</h3>
        {icon && (
          <button
            type="button"
            className="stat-card__icon"
            onClick={onClickIcon}
            aria-label={`${title} settings`}
          >
            {icon}
          </button>
        )}
      </div>
      <div className="stat-card__count">{count}</div>
      {subtitle && <div className="stat-card__subtitle">{subtitle}</div>}
    </div>
  );
};