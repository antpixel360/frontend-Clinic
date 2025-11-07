import React, { useEffect, useMemo, useRef, useState } from "react";
import "../styles/clinical.css";
import { INDIA_STATES } from "../data/indiaStates";
import {
  createAppointment,
  getClinics,
  getPatientByMobile,
  type AppointmentRequest,
  type Clinic,
} from "../lib/api";
import {
  getAvailableDatesForMonth,
  parseClinicRule,
  nextAvailableDate,
} from "../lib/schedule";

/* ===== Inline DateInput (input-like box + popover calendar) ===== */

const pad = (n: number) => `${n}`.padStart(2, "0");
const toISO = (d: Date) =>
  `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
const toDisplay = (iso?: string) => {
  if (!iso) return "";
  const d = new Date(iso + "T00:00:00");
  if (isNaN(d.getTime())) return "";
  return `${pad(d.getDate())}/${pad(d.getMonth() + 1)}/${d.getFullYear()}`; // DD/MM/YYYY
};
const todayISO = () => toISO(new Date());
const todayDisplay = () => toDisplay(todayISO());

function DateInput({
  value,
  onChange,
  isDateAvailable,
  disabled,
  placeholder = todayDisplay(), // show today's date in the box if empty
}: {
  value?: string;
  onChange: (dateIso: string) => void;
  isDateAvailable: (d: Date) => boolean;
  disabled?: boolean;
  placeholder?: string;
}) {
  const [open, setOpen] = useState(false);
  const displayValue = useMemo(() => toDisplay(value), [value]);

  // calendar view month
  const initial = value ? new Date(value + "T00:00:00") : new Date();
  const [view, setView] = useState<Date>(
    new Date(initial.getFullYear(), initial.getMonth(), 1)
  );
  const wrapRef = useRef<HTMLDivElement | null>(null);

  // Close on outside click / ESC
  useEffect(() => {
    if (!open) return;
    const onDocClick = (e: MouseEvent) => {
      if (wrapRef.current && !wrapRef.current.contains(e.target as Node))
        setOpen(false);
    };
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setOpen(false);
    };
    document.addEventListener("mousedown", onDocClick);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("mousedown", onDocClick);
      document.removeEventListener("keydown", onKey);
    };
  }, [open]);

  // Build month cells
  const y = view.getFullYear();
  const m = view.getMonth();
  const monthStart = new Date(y, m, 1);
  const startWeekday = monthStart.getDay(); // 0=Sun..6=Sat
  const daysInMonth = new Date(y, m + 1, 0).getDate();

  const cells: (Date | null)[] = [];
  for (let i = 0; i < startWeekday; i++) cells.push(null);
  for (let d = 1; d <= daysInMonth; d++) cells.push(new Date(y, m, d));

  const selected = value ? new Date(value + "T00:00:00") : null;

  const prevMonth = () => setView(new Date(y, m - 1, 1));
  const nextMonth = () => setView(new Date(y, m + 1, 1));

  const selectDate = (d: Date) => {
    if (!isDateAvailable(d)) return;
    onChange(toISO(d));
    setOpen(false);
  };

  return (
    <div className="dp" ref={wrapRef}>
      <button
        type="button"
        className={`dp__control ${disabled ? "is-disabled" : ""}`}
        onClick={() => !disabled && setOpen((v) => !v)}
        aria-haspopup="dialog"
        aria-expanded={open}
        disabled={disabled}
      >
        <span className="dp__icon" aria-hidden>
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none">
            <path
              d="M7 2v3M17 2v3M3.5 9.5h17M5 6h14a1 1 0 0 1 1 1v12a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V7a1 1 0 0 1 1-1Z"
              stroke="currentColor"
              strokeWidth="1.5"
              strokeLinecap="round"
            />
          </svg>
        </span>
        <span className={`dp__value ${displayValue ? "" : "is-placeholder"}`}>
          {displayValue || placeholder}
        </span>
        <span className="dp__chev" aria-hidden>
          ▾
        </span>
      </button>

      {open && (
        <div className="dp__popover" role="dialog" aria-label="Choose an appointment date">
          <div className="cal">
            <div className="cal__header">
              <button
                type="button"
                className="cal__nav"
                onClick={prevMonth}
                aria-label="Previous month"
              >
                ‹
              </button>
              <div className="cal__title">
                {view.toLocaleString(undefined, {
                  month: "long",
                  year: "numeric",
                })}
              </div>
              <button
                type="button"
                className="cal__nav"
                onClick={nextMonth}
                aria-label="Next month"
              >
                ›
              </button>
            </div>
            <div className="cal__week">
              <span>Sun</span>
              <span>Mon</span>
              <span>Tue</span>
              <span>Wed</span>
              <span>Thu</span>
              <span>Fri</span>
              <span>Sat</span>
            </div>
            <div className="cal__grid" role="grid">
              {cells.map((d, i) => {
                if (!d) return <div key={i} className="cal__cell cal__cell--empty" />;
                const today = new Date();
                today.setHours(0, 0, 0, 0);
                const isPast = d < today;
                const avail = !isPast && isDateAvailable(d);
                const isSel = selected && d.toDateString() === selected.toDateString();

                return (
                  <button
                    key={i}
                    type="button"
                    className={[
                      "cal__cell",
                      avail ? "cal__cell--available" : "cal__cell--disabled",
                      isSel ? "cal__cell--selected" : "",
                    ].join(" ")}
                    onClick={() => avail && selectDate(d)}
                    disabled={!avail}
                    aria-disabled={!avail}
                    aria-current={isSel ? "date" : undefined}
                  >
                    {d.getDate()}
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

/* ===== AppointmentBooking (now uses backend clinics + POST booking) ===== */

const AppointmentBooking: React.FC = () => {
  // step: 1 = schedule, 2 = patient phone, 3 = patient details
  const [step, setStep] = useState<1 | 2 | 3>(1);

  // Clinics from backend
  const [clinics, setClinics] = useState<Clinic[]>([]);
  const [loadingClinics, setLoadingClinics] = useState(true);

  // Step 1 — location -> clinic auto, date
  const [location, setLocation] = useState("");
  const [clinicId, setClinicId] = useState<string>("");
  const [date, setDate] = useState(""); // ISO yyyy-mm-dd

  // Step 2
  const [mobile, setMobile] = useState("");

  // Step 3
  const [fullName, setFullName] = useState("");
  const [gender, setGender] = useState<"Male" | "Female" | "Other" | "">("");
  const [dob, setDob] = useState("");
  const [city, setCity] = useState("");
  const [district, setDistrict] = useState("");
  const [state, setState] = useState("");
  const [prefilled, setPrefilled] = useState(false);

  // Confirmation modal
  const [showConfirm, setShowConfirm] = useState(false);

  const doctorName = "Dr. Santosh Kumar Dash";

  // Load clinics from backend
  useEffect(() => {
    let cancelled = false;
    (async () => {
      try {
        const list = await getClinics();
        if (!cancelled) setClinics(list);
      } catch (e) {
        console.error("Failed to load clinics", e);
      } finally {
        if (!cancelled) setLoadingClinics(false);
      }
    })();
    return () => {
      cancelled = true;
    };
  }, []);

  const selectedClinic = useMemo<Clinic | undefined>(() => {
    if (clinicId) return clinics.find((c) => c.id === clinicId);
    if (location) return clinics.find((c) => c.location === location);
    return undefined;
  }, [clinicId, location, clinics]);

  const locations = useMemo(
    () => Array.from(new Set(clinics.map((c) => c.location))),
    [clinics]
  );

  const dateLabel = useMemo(() => {
    if (!date) return "";
    try {
      const d = new Date(date + "T00:00:00");
      return d.toLocaleDateString(undefined, {
        year: "numeric",
        month: "long",
        day: "numeric",
      });
    } catch {
      return date;
    }
  }, [date]);

  const progressWidth = useMemo(
    () => (step === 1 ? "0%" : step === 2 ? "50%" : "100%"),
    [step]
  );

  const goTop = () => {
    const top = document.querySelector(
      ".appointment-section, .patient-section, .details-section"
    );
    top?.scrollIntoView({ behavior: "smooth", block: "start" });
  };

  // Safe availability predicate using the parsed clinic rule from backend
  const isDateAvailable = (d: Date) => {
    // Fallback while clinic/rules are not loaded: allow Mon–Fri so UI isn’t completely disabled
    if (!selectedClinic || !selectedClinic.ruleType) {
      const day = d.getDay(); // 0=Sun..6=Sat
      const today = new Date(new Date().toDateString());
      return day >= 1 && day <= 5 && d >= today;
    }
    const rule = parseClinicRule(
      selectedClinic.ruleType,
      selectedClinic.weekdays ?? null
    );
    const set = getAvailableDatesForMonth(rule, d);
    const today = new Date(new Date().toDateString());
    return set.has(d.getDate()) && d >= today;
  };

  // When location changes, auto-select clinic and auto-pick the next available date
  const onLocationChange = (val: string) => {
    setLocation(val);
    const match = clinics.find((c) => c.location === val);
    setClinicId(match ? match.id : "");
    // compute next available from today
    if (match && match.ruleType) {
      const rule = parseClinicRule(match.ruleType, match.weekdays ?? null);
      const next = nextAvailableDate(rule, new Date());
      setDate(next ? toISO(next) : "");
    } else {
      setDate("");
    }
  };

  // Also auto-pick or fix date when selected clinic changes or when current date becomes invalid
  useEffect(() => {
    if (!selectedClinic) {
      setDate("");
      return;
    }
    const today = new Date(new Date().toDateString());
    const current = date ? new Date(date + "T00:00:00") : null;

    // If current date is missing or no longer available, pick the next available date
    const needNew =
      !current ||
      current < today ||
      !isDateAvailable(current);

    if (needNew) {
      if (selectedClinic.ruleType) {
        const rule = parseClinicRule(selectedClinic.ruleType, selectedClinic.weekdays ?? null);
        const next = nextAvailableDate(rule, today);
        setDate(next ? toISO(next) : "");
      } else {
        // Fallback Mon–Fri next date
        let probe = new Date(today);
        for (let i = 0; i < 120; i++) {
          const day = probe.getDay();
          if (day >= 1 && day <= 5) {
            setDate(toISO(probe));
            break;
          }
          probe.setDate(probe.getDate() + 1);
        }
      }
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [selectedClinic?.id, selectedClinic?.ruleType, selectedClinic?.weekdays]);

  // Fetch and prefill previous patient details by mobile
  const fetchAndPrefill = async () => {
    if (mobile.length !== 10) return false;
    try {
      const profile = await getPatientByMobile(mobile);
      if (profile) {
        setFullName(profile.fullName || "");
        setGender((profile.gender as any) || "");
        setDob(profile.dob || "");
        setCity(profile.city || "");
        setDistrict(profile.district || "");
        setState(profile.state || "");
        setPrefilled(true);
        return true;
      }
    } catch (err) {
      console.warn("[prefill] lookup failed", err);
    }
    return false;
  };

  // Step submits
  const submitStep1 = (e: React.FormEvent) => {
    e.preventDefault();
    if (!location || !selectedClinic || !date) return;
    setStep(2);
    goTop();
  };

  const submitStep2 = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!mobile || mobile.length !== 10) return;

    // Ensure we try to prefill before moving on
    await fetchAndPrefill();

    setStep(3);
    goTop();
  };

  const submitStep3Book = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedClinic) return;
    if (!fullName || !gender || !dob || !city || !district || !state) return;

    const payload: AppointmentRequest = {
      clinicId: selectedClinic.id,
      date, // yyyy-mm-dd (appointment date)
      mobile, // from step 2
      fullName,
      gender,
      dob, // yyyy-mm-dd
      city,
      district,
      state,
    };

    try {
      await createAppointment(payload);
      setShowConfirm(true);
    } catch (err: any) {
      alert(err?.message || "Failed to book. Please try another date.");
    }
  };

  return (
    <>
      {/* Stepper */}
      <div className="stepper-wrap">
        <div className="container">
          <div className="stepper" role="tablist" aria-label="Booking steps">
            <div className="stepper__line" />
            <div className="stepper__progress" style={{ width: progressWidth }} />
            <div
              className={`step ${step > 1 ? "done" : "active"}`}
              role="tab"
              aria-selected={step === 1}
            >
              <div className="dot">1</div>
              <div className="label">Schedule Appointment</div>
            </div>
            <div
              className={`step ${step > 2 ? "done" : step === 2 ? "active" : ""}`}
              role="tab"
              aria-selected={step === 2}
            >
              <div className="dot">2</div>
              <div className="label">Patient Info</div>
            </div>
            <div
              className={`step ${step === 3 ? "active" : ""}`}
              role="tab"
              aria-selected={step === 3}
            >
              <div className="dot">3</div>
              <div className="label">Patient Details</div>
            </div>
          </div>
        </div>
      </div>

      {step === 1 && (
        <section className="appointment-section" aria-label="Schedule Appointment">
          <div className="container">
            <div className="appt-head">
              <div>
                <div className="eyebrow">E‑Appointment</div>
                <h2 className="appt-title">Schedule Your Appointment</h2>
                <div className="doctor-name">DR. SANTOSH KUMAR DASH</div>
              </div>
              <div className="fee">
                Appointment Fee : <span className="fee-amt">₹ 1000/-</span>
              </div>
            </div>

            <div className="time-band">
              {selectedClinic ? (
                <>
                  {selectedClinic.clinic} · {selectedClinic.location} ·{" "}
                  <strong>{selectedClinic.scheduleLabel}</strong>
                </>
              ) : loadingClinics ? (
                <>Loading locations…</>
              ) : (
                <>Select a location to see available days and timings.</>
              )}
            </div>

            <form onSubmit={submitStep1} className="appt-form">
              <div className="form-grid">
                <div className="field">
                  <label className="field-label">
                    Location<span className="req">*</span>
                  </label>
                  <select
                    className="input"
                    value={location}
                    onChange={(e) => onLocationChange(e.target.value)}
                    required
                    disabled={loadingClinics}
                  >
                    <option value="">
                      {loadingClinics ? "Loading…" : "Select Location"}
                    </option>
                    {locations.map((loc) => (
                      <option key={loc} value={loc}>
                        {loc}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="field">
                  <label className="field-label">Clinic Name</label>
                  <input
                    className="input"
                    type="text"
                    value={selectedClinic?.clinic ?? ""}
                    readOnly
                    placeholder="Auto-selected from Location"
                  />
                </div>

                <div className="field">
                  <label className="field-label">
                    Appointment Date<span className="req">*</span>
                  </label>
                  <DateInput
                    value={date}
                    onChange={setDate}
                    isDateAvailable={isDateAvailable}
                    disabled={!selectedClinic}
                  />
                </div>
              </div>

              <div className="form-actions">
                <button
                  type="submit"
                  className="btn-next"
                  disabled={!location || !selectedClinic || !date}
                >
                  Next
                </button>
              </div>
            </form>
          </div>
        </section>
      )}

      {step === 2 && (
        <section className="patient-section" aria-label="Patient Information">
          <div className="container">
            <div className="info-eyebrow">Information</div>
            <h2 className="info-title">Patient Information</h2>

            <form onSubmit={submitStep2} className="patient-form">
              <div className="patient-row">
                <label className="field-label">
                  Please Enter Your Mobile No<span className="req">*</span>
                </label>
                <div className="patient-input-row">
                  <input
                    type="tel"
                    pattern="[0-9]{10}"
                    maxLength={10}
                    placeholder="Enter Mobile No"
                    className="input patient-input"
                    value={mobile}
                    onChange={(e) => setMobile(e.target.value.replace(/\D/g, ""))}
                    onBlur={fetchAndPrefill}
                    required
                  />
                  <button type="submit" className="btn-next patient-next">
                    Next
                  </button>
                </div>
              </div>

              <p className="mobile-note">
                *If you are an existing patient, we’ll fetch your saved details
                automatically.
              </p>
            </form>
          </div>
        </section>
      )}

      {step === 3 && (
        <section className="details-section" aria-label="Patient Details">
          <div className="container">
            <div className="info-eyebrow">Details</div>
            <h2 className="info-title">Patient Details</h2>

            {prefilled && (
              <div
                style={{
                  marginBottom: 12,
                  color: "#065f46",
                  background: "#ecfdf5",
                  border: "1px solid #a7f3d0",
                  padding: "10px 12px",
                  borderRadius: 8,
                }}
              >
                We found your previous details and pre-filled this form. You can
                review and edit if needed.
              </div>
            )}

            <form onSubmit={submitStep3Book} className="details-form">
              <div className="form-grid-3">
                <div className="field">
                  <label className="field-label">
                    Full Name<span className="req">*</span>
                  </label>
                  <input
                    type="text"
                    className="input"
                    placeholder="Enter Full Name"
                    value={fullName}
                    onChange={(e) => setFullName(e.target.value)}
                    required
                  />
                </div>

                <div className="field">
                  <label className="field-label">
                    Gender<span className="req">*</span>
                  </label>
                  <div className="inline-group">
                    <label className="radio">
                      <input
                        type="radio"
                        name="gender"
                        value="Male"
                        checked={gender === "Male"}
                        onChange={(e) => setGender(e.target.value as any)}
                        required
                      />
                      <span>Male</span>
                    </label>
                    <label className="radio">
                      <input
                        type="radio"
                        name="gender"
                        value="Female"
                        checked={gender === "Female"}
                        onChange={(e) => setGender(e.target.value as any)}
                        required
                      />
                      <span>Female</span>
                    </label>
                    <label className="radio">
                      <input
                        type="radio"
                        name="gender"
                        value="Other"
                        checked={gender === "Other"}
                        onChange={(e) => setGender(e.target.value as any)}
                        required
                      />
                      <span>Other</span>
                    </label>
                  </div>
                </div>

                <div className="field">
                  <label className="field-label">
                    Date of Birth<span className="req">*</span>
                  </label>
                  <input
                    type="date"
                    className="input"
                    value={dob}
                    onChange={(e) => setDob(e.target.value)}
                    required
                  />
                </div>
              </div>

              <div className="form-grid-3">
                <div className="field">
                  <label className="field-label">
                    City<span className="req">*</span>
                  </label>
                  <input
                    type="text"
                    className="input"
                    placeholder="City"
                    value={city}
                    onChange={(e) => setCity(e.target.value)}
                    required
                  />
                </div>
                <div className="field">
                  <label className="field-label">
                    District<span className="req">*</span>
                  </label>
                  <input
                    type="text"
                    className="input"
                    placeholder="District"
                    value={district}
                    onChange={(e) => setDistrict(e.target.value)}
                    required
                  />
                </div>
                <div className="field">
                  <label className="field-label">
                    State<span className="req">*</span>
                  </label>
                  <select
                    className="input"
                    value={state}
                    onChange={(e) => setState(e.target.value)}
                    required
                  >
                    <option value="">Select State</option>
                    {INDIA_STATES.map((s) => (
                      <option key={s} value={s}>
                        {s}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="form-grid-3">
                <div className="field">
                  <label className="field-label">
                    Mobile No<span className="req">*</span>
                  </label>
                  <input type="tel" className="input" value={mobile} readOnly />
                </div>
              </div>

              <div className="form-actions space-between">
                <button
                  type="button"
                  className="btn-outline-small"
                  onClick={() => {
                    setStep(2);
                    goTop();
                  }}
                >
                  Back
                </button>
                <button type="submit" className="btn-next">
                  Book Now
                </button>
              </div>
            </form>
          </div>
        </section>
      )}

      {showConfirm && (
        <div className="modal-backdrop" role="dialog" aria-modal="true">
          <div className="modal-card" role="document">
            <div className="modal-title">Appointment Confirmed</div>
            <p className="modal-body">
              Your appointment is fixed with <strong>{doctorName}</strong> at{" "}
              <strong>{selectedClinic?.clinic}</strong>,{" "}
              <strong>{selectedClinic?.location}</strong> on{" "}
              <strong>{dateLabel || date}</strong>.
            </p>
            <div className="modal-actions">
              <button className="btn-next" onClick={() => setShowConfirm(false)}>
                OK
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
};

export default AppointmentBooking;