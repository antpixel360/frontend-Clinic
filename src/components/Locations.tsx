import React, { useEffect, useMemo, useRef, useState } from "react";
import "../styles/locations.css"; // corner washes + animations

// Inline icons sized by current text using 1em for a consistent inline look
const PhoneIcon = ({ className = "" }) => (
  <svg
    className={`inline-block align-middle w-[1em] h-[1em] ${className}`}
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="1.8"
    strokeLinecap="round"
    strokeLinejoin="round"
    aria-hidden="true"
    focusable="false"
  >
    <path d="M22 16.92v2a2 2 0 0 1-2.18 2 19.83 19.83 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6A19.83 19.83 0 0 1 2.92 4.18 2 2 0 0 1 4.86 2h2a2 2 0 0 1 2 1.72c.12.9.34 1.77.66 2.6a2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.48-1.02a2 2 0 0 1 2.11-.45c.83.32 1.7.54 2.6.66A2 2 0 0 1 22 16.92z" />
  </svg>
);

const MapPinIcon = ({ className = "" }) => (
  <svg
    className={`inline-block align-middle w-[1em] h-[1em] ${className}`}
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="1.8"
    strokeLinecap="round"
    strokeLinejoin="round"
    aria-hidden="true"
    focusable="false"
  >
    <path d="M21 10c0 6-9 12-9 12S3 16 3 10a9 9 0 1 1 18 0z" />
    <circle cx="12" cy="10" r="3" />
  </svg>
);

const CalendarIcon = ({ className = "" }) => (
  <svg
    className={`inline-block align-middle w-[1em] h-[1em] ${className}`}
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="1.8"
    strokeLinecap="round"
    strokeLinejoin="round"
    aria-hidden="true"
    focusable="false"
  >
    <rect x="3" y="4" width="18" height="18" rx="2" />
    <path d="M16 2v4M8 2v4M3 10h18" />
  </svg>
);

type Location = {
  id: string;
  name: string;
  address: string;
  city?: string;
  state?: string;
  postcode?: string;
  phone?: string;
  mapsQuery?: string;      // optional override (or use "lat,long")
  image?: string;          // top image for each card
  appointmentUrl?: string; // if you have an online booking URL
};

const LOCATIONS: Location[] = [
  {
    id: "main-clinic",
    name: "Main Clinic (Kalinga Hospital Sq.)",
    address: "Near Kalinga Hospital Square",
    city: "Bhubaneswar",
    state: "OD",
    postcode: "751xxx",
    phone: "+919999999001",
    image:
      "https://images.unsplash.com/photo-1586773860418-d37222d8fce3?auto=format&fit=crop&w=1600&q=60",
  },
  {
    id: "sum-hospital",
    name: "SUM Hospital OPD",
    address: "SUM Hospital Campus",
    city: "Bhubaneswar",
    state: "OD",
    postcode: "751yyy",
    phone: "+919999999002",
    image:
      "https://images.unsplash.com/photo-1582719478250-c89cae4dc85b?auto=format&fit=crop&w=1600&q=60",
  },
  {
    id: "khandagiri",
    name: "Khandagiri Clinic",
    address: "Khandagiri",
    city: "Bhubaneswar",
    state: "OD",
    postcode: "751zzz",
    phone: "+919999999003",
    image:
      "https://images.unsplash.com/photo-1576765608622-067973a79b21?auto=format&fit=crop&w=1600&q=60",
  },
  {
    id: "patia",
    name: "Patia Clinic",
    address: "Patia",
    city: "Bhubaneswar",
    state: "OD",
    postcode: "751016",
    phone: "+919999999004",
    image:
      "https://images.unsplash.com/photo-1583912267552-cfe1cf8583f1?auto=format&fit=crop&w=1600&q=60",
  },
  {
    id: "chandrasekharpur",
    name: "Chandrasekharpur Clinic",
    address: "Chandrasekharpur",
    city: "Bhubaneswar",
    state: "OD",
    postcode: "751023",
    phone: "+919999999005",
    image:
      "https://images.unsplash.com/photo-1579684385127-1ef15d508118?auto=format&fit=crop&w=1600&q=60",
  },
  // KIMS — address shown exactly as requested
  {
    id: "kims",
    name: "Kalinga Institute of Medical Sciences (KIMS)",
    address: "Bhubaneswar, Odisha – 751024",
    city: undefined,
    state: undefined,
    postcode: undefined,
    phone: "+91 674 711 1000",
    image:
      "https://images.unsplash.com/photo-1589758438368-0ad531db3366?auto=format&fit=crop&w=1600&q=60",
  },
  {
    id: "old-town",
    name: "Old Town Clinic",
    address: "Old Town",
    city: "Bhubaneswar",
    state: "OD",
    postcode: "751002",
    phone: "+919999999006",
    image:
      "https://images.unsplash.com/photo-1589758438368-0ad531db3366?auto=format&fit=crop&w=1600&q=60",
  },
];

// Show only 6 cards (omit any extra)
const VISIBLE_LOCATIONS = LOCATIONS.slice(0, 6);

function mapsDestination(loc: Location) {
  const q =
    loc.mapsQuery ||
    [loc.address, loc.city, loc.state, loc.postcode].filter(Boolean).join(", ");
  return encodeURIComponent(q);
}
function mapsViewURL(loc: Location) {
  return `https://www.google.com/maps/search/?api=1&query=${mapsDestination(loc)}`;
}
function toTel(num?: string) {
  return num ? `tel:${num.replace(/\D/g, "")}` : undefined;
}

export default function Locations() {
  const [activeId, setActiveId] = useState<string>(VISIBLE_LOCATIONS[0].id);
  const active = useMemo(
    () => VISIBLE_LOCATIONS.find((l) => l.id === activeId) || VISIBLE_LOCATIONS[0],
    [activeId]
  );

  // Track which cards have entered the viewport (so React controls the class)
  const [inView, setInView] = useState<Record<string, boolean>>({});
  const cardRefs = useRef<Array<HTMLDivElement | null>>([]);

  useEffect(() => {
    const els = cardRefs.current.filter(Boolean) as HTMLDivElement[];
    if (!els.length) return;

    const io = new IntersectionObserver(
      (entries) => {
        entries.forEach((e) => {
          if (!e.isIntersecting) return;
          const id = (e.target as HTMLElement).dataset.id;
          if (!id) return;
          // Set once; don't remove on re-render
          setInView((prev) => (prev[id] ? prev : { ...prev, [id]: true }));
          io.unobserve(e.target);
        });
      },
      { threshold: 0.18, rootMargin: "80px" }
    );

    els.forEach((el) => io.observe(el));
    return () => io.disconnect();
  }, []);

  return (
    <section id="locations" className="locations-section relative pt-8 md:pt-10 pb-16 md:pb-20">
      {/* Corner color washes */}
      <div className="locations-bg pointer-events-none absolute inset-0 -z-10" aria-hidden="true" />

      <div className="hero-inner">
        <div className="section-head mb-8 text-center max-w-3xl mx-auto">
          <h2 className="text-3xl md:text-4xl font-extrabold text-blue-900">
            OPD Consultation Locations
          </h2>
          <p className="text-slate-600 mt-2">
            Prof. Dr. Santosh Kumar Dash provides consultations at multiple locations on specific days in a month for your convenience. Prior appointment is recommended.
          </p>
        </div>

        {/* Bigger cards: 2 columns on lg (larger cards), 3 on xl */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-2 xl:grid-cols-3 gap-8">
          {VISIBLE_LOCATIONS.map((loc, i) => {
            const isActive = loc.id === activeId;
            const telHref = toTel(loc.phone);
            const appointmentHref = loc.appointmentUrl || telHref;
            const fullAddress = [loc.address, loc.city, loc.state, loc.postcode].filter(Boolean).join(", ");

            return (
              <div
                key={loc.id}
                data-id={loc.id}
                ref={(el) => (cardRefs.current[i] = el)}
                role="button"
                tabIndex={0}
                onClick={() => setActiveId(loc.id)}
                onKeyDown={(e) => {
                  if (e.key === "Enter" || e.key === " ") setActiveId(loc.id);
                }}
                className={[
                  "loc-card",
                  inView[loc.id] ? "is-inview" : "", // React-controlled reveal class
                  "group cursor-pointer text-left rounded-2xl border bg-white/90 shadow-sm transition-transform",
                  "border-slate-200 hover:border-blue-400/60",
                  isActive ? "is-active ring-2 ring-blue-600/30 border-blue-300" : "",
                  "p-6",
                ].join(" ")}
                style={{ ["--stagger" as any]: `${i * 90}ms` }}
              >
                {/* Top image (space reserved via CSS) */}
                <div className="card-img rounded-xl -mx-6 -mt-6 mb-5">
                  <img
                    src={loc.image}
                    alt={loc.name}
                    decoding="async"
                    {...(i < 3 ? { fetchPriority: "high" as const } : {})}
                  />
                  {isActive && (
                    <span className="active-badge absolute top-3 right-3 inline-flex items-center gap-1 rounded-full bg-blue-50/90 px-2 py-0.5 text-xs text-blue-700 shadow">
                      Active
                    </span>
                  )}
                </div>

                {/* Name */}
                <h3 className="text-xl font-semibold text-slate-900">{loc.name}</h3>

                {/* Map location line with icon (address) */}
                {fullAddress && (
                  <div className="mt-1 text-sm flex items-center gap-2 text-slate-600">
                    <MapPinIcon className="text-blue-600" />
                    <span>{fullAddress}</span>
                  </div>
                )}

                {/* Line 1: phone icon + "Call for Booking" + number */}
                {loc.phone && (
                  <div className="mt-3 text-sm flex flex-wrap items-center gap-2 text-slate-700">
                    <PhoneIcon className="text-emerald-600" />
                    <span>Call for Booking</span>
                    {telHref && (
                      <a className="text-blue-600 hover:underline" href={telHref}>
                        {loc.phone}
                      </a>
                    )}
                  </div>
                )}

                {/* Line 2: calendar icon + days */}
                <div className="mt-1 text-sm flex items-center gap-2 text-slate-700">
                  <CalendarIcon className="text-slate-700" />
                  <span>Monday, Wednesday, and Friday.</span>
                </div>

                {/* Actions */}
                <div className="mt-4 flex flex-wrap gap-2">
                  <a
                    className="btn-map inline-flex items-center gap-2 rounded-full bg-blue-900 text-white text-sm px-3 py-1.5 shadow hover:bg-blue-700"
                    href={mapsViewURL(loc)}
                    target="_blank"
                    rel="noopener noreferrer"
                    onClick={(e) => e.stopPropagation()}
                  >
                    <MapPinIcon className="text-white" />
                    View on Map
                  </a>
                  {appointmentHref && (
                    <a
                      className="btn-apt inline-flex items-center gap-2 rounded-full bg-emerald-500 text-white text-sm px-3 py-1.5 shadow hover:bg-emerald-600"
                      href={appointmentHref}
                      target={loc.appointmentUrl ? "_blank" : undefined}
                      rel={loc.appointmentUrl ? "noopener noreferrer" : undefined}
                      onClick={(e) => e.stopPropagation()}
                    >
                      <CalendarIcon className="text-white" />
                      Book Appointment
                    </a>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}