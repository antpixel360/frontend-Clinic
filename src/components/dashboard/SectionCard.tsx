import React from 'react';

interface SectionCardProps {
  title: string;
  subtext?: string;
  rightSlot?: React.ReactNode;
  children: React.ReactNode;
  pad?: boolean;
}

export const SectionCard: React.FC<SectionCardProps> = ({
  title, subtext, rightSlot, children, pad = true
}) => {
  return (
    <section className="section-card">
      <header className="section-card__header">
        <div>
          <h4 className="section-card__title">{title}</h4>
          {subtext && <p className="section-card__subtext">{subtext}</p>}
        </div>
        {rightSlot && <div className="section-card__right">{rightSlot}</div>}
      </header>
      <div className={pad ? 'section-card__body' : ''}>{children}</div>
    </section>
  );
};