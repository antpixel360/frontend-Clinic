import React, { useMemo, useRef, useEffect, useState } from "react";
import "../../styles/updates.css";

export type UpdateItem = {
  text: string;
  href?: string;
  external?: boolean;
};

interface Props {
  items: UpdateItem[];
  label?: string;
  durationSec?: number;
  className?: string;
  compact?: boolean;
  showChips?: boolean;
  pauseOnHover?: boolean;
}

const UpdatesBar: React.FC<Props> = ({
  items,
  label = "Updates",
  durationSec,
  className = "",
  compact = false,
  showChips = false,
  pauseOnHover = true,
}) => {
  const cleaned = useMemo(
    () => items.filter(i => i.text && i.text.trim().length > 0),
    [items]
  );

  // Duplicate for seamless loop
  const trackItems = useMemo(() => [...cleaned, ...cleaned], [cleaned]);

  // Duration heuristic if not supplied
  const baseDuration = useMemo(() => {
    if (durationSec) return durationSec;
    // Fallback: 6s per original item, minimum 20s
    return Math.max(20, cleaned.length * 6);
  }, [durationSec, cleaned.length]);

  const [paused, setPaused] = useState(false);

  // Optional: dynamic duration based on pixel width (uncomment if desired)
  /*
  const trackRef = useRef<HTMLDivElement | null>(null);
  const [dynDuration, setDynDuration] = useState<number>(baseDuration);

  useEffect(() => {
    if (!trackRef.current) return;
    const width = trackRef.current.scrollWidth / 2; // original set width
    // Approx: characters per second ~ (width / 12px per char) / (duration)
    // Target ~ 45–55 chars per second; adjust scaling below:
    const seconds = Math.max(20, width / 60); // tune denominator for speed
    setDynDuration(seconds);
  }, [baseDuration, cleaned.length]);
  */

  return (
    <section
      role="region"
      aria-label="Latest updates"
      className={[
        "updates-bar",
        compact ? "updates-bar--compact" : "",
        showChips ? "updates-bar--chips" : "",
        pauseOnHover ? "updates-bar--pausable" : "",
        paused ? "is-paused" : "",
        className
      ].join(" ")}
      style={{
        ["--updates-duration" as any]: `${baseDuration}s`,
        // If using dynamic width-based duration, replace baseDuration with dynDuration
      }}
      data-paused={paused ? "true" : "false"}
    >
      <div className="updates-inner">
        <div className="updates-row">
          <div className="updates-label">
            <span className="updates-label__text">{label}</span>
            <button
              type="button"
              className="updates-pause-btn"
              aria-label={paused ? "Resume scrolling updates" : "Pause scrolling updates"}
              aria-pressed={paused}
              onClick={() => setPaused(p => !p)}
            >
              {paused ? "Play" : "Pause"}
            </button>
          </div>
          <div className="updates-viewport">
            <div className="updates-fade-left" aria-hidden />
            <div className="updates-fade-right" aria-hidden />
            <div className="updates-track" /* ref={trackRef} */>
              {trackItems.map((item, i) => {
                const element = showChips ? (
                  <span className="update-text update-text--chip">{item.text}</span>
                ) : (
                  <span className="update-text">{item.text}</span>
                );
                if (item.href) {
                  return (
                    <a
                      key={`${item.text}-${i}`}
                      href={item.href}
                      target={item.external ? "_blank" : undefined}
                      rel={item.external ? "noopener noreferrer" : undefined}
                      className="update-item update-item--link"
                    >
                      {element}
                    </a>
                  );
                }
                return (
                  <span key={`${item.text}-${i}`} className="update-item">
                    {element}
                  </span>
                );
              })}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};

export default UpdatesBar;