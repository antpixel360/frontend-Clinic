import React from 'react';

/**
 * Accent palette keys align with your CSS:
 * .stat-card--accent-blue | teal | amber | rose
 * and/or data-accent attribute selectors.
 */
export type StatAccent = 'blue' | 'teal' | 'amber' | 'rose';

export interface StatCardProps {
  title: string;
  count: number | string;
  subtitle?: string;
  icon?: React.ReactNode;
  onClickIcon?: () => void;

  /* New premium props (all optional to keep backward compatibility) */
  badgeText?: string;            // small status badge (e.g. "3 urgent")
  linkText?: string;             // footer link label (e.g. "View Schedule")
  linkHref?: string;             // footer link target (e.g. "#schedule")
  accent?: StatAccent;           // themed border / glow
  loading?: boolean;             // show placeholder while data loads
  className?: string;            // external class overrides
  'aria-describedby'?: string;   // accessibility hook
}

/**
 * Upgraded StatCard component:
 * - Preserves previous structure (.stat-card__head, .stat-card__title, .stat-card__count, .stat-card__subtitle)
 * - Adds new premium layout blocks (.stat-card__top, .stat-card__main, .stat-card__footerLink)
 * - All new props are optional; old usages compile unchanged.
 */
export const StatCard: React.FC<StatCardProps> = ({
  title,
  count,
  subtitle,
  icon,
  onClickIcon,
  badgeText,
  linkText,
  linkHref,
  accent = 'blue',
  loading = false,
  className = '',
  ...rest
}) => {
  return (
    <div
      className={[
        'stat-card',
        `stat-card--accent-${accent}`,
        className
      ].join(' ')}
      data-accent={accent}
      {...rest}
    >
      {/* Top region (replaces old head) */}
      <div className="stat-card__top stat-card__head">
        <h3 className="stat-card__title">{title}</h3>

        {(icon || badgeText) && (
          <div className="flex items-start gap-2">
            {badgeText && (
              <span className="stat-card__badge">{badgeText}</span>
            )}
            {icon && (
              <button
                type="button"
                className="stat-card__icon"
                onClick={onClickIcon}
                aria-label={`${title} icon action`}
              >
                {icon}
              </button>
            )}
          </div>
        )}
      </div>

      {/* Main metric block */}
      <div className="stat-card__main">
        <div className="stat-card__count">
          {loading ? <span className="opacity-50 select-none">--</span> : count}
        </div>
        {subtitle && (
          <div className="stat-card__subtitle stat-card__caption">
            {subtitle}
          </div>
        )}
      </div>

      {/* Footer link (optional) */}
      {linkText && linkHref && (
        <a
          href={linkHref}
          className="stat-card__footerLink"
          aria-label={`${linkText} for ${title}`}
        >
          {linkText}
          <span className="stat-card__footerArrow" aria-hidden>↗</span>
        </a>
      )}
    </div>
  );
};

export default StatCard;