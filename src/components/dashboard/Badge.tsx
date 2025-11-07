import React from 'react';
import clsx from 'clsx';

type Variant =
  | 'pending'
  | 'confirmed'
  | 'urgent'
  | 'followup'
  | 'new-patient'
  | 'neutral';

export const Badge: React.FC<{ variant: Variant; children: React.ReactNode }> = ({ variant, children }) => {
  return (
    <span className={clsx('badge', `badge--${variant}`)}>
      {children}
    </span>
  );
};