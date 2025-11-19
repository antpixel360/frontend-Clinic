import React, { useState } from "react";
import { buildPrescriptionText } from "../../lib/formatPrescriptionText";
import { createPrescription } from "../../lib/doctorApi.prescription";
import type { MedicationInput, PrescriptionBuilderState } from "../../lib/prescription";

export interface RxBuilderProps {
  appointmentId: number;
  patientName: string;
  initialWeight?: string;
  initialBloodPressure?: string;
  onCreated: (data: { id: number; text: string }) => void;
  onCancel: () => void;
}

const makeMedication = (): MedicationInput => ({
  id: crypto.randomUUID(),
  name: "",
  dosage: "",
  route: "Oral",
  frequency: "",
  durationDays: 0,
  allowRefills: false,
  refills: 0,
  instructions: "",
});

const RxBuilder: React.FC<RxBuilderProps> = ({
  appointmentId,
  patientName,
  initialWeight,
  initialBloodPressure,
  onCreated,
  onCancel
}) => {
  const [weight, setWeight] = useState(initialWeight || "");
  const [bloodPressure, setBloodPressure] = useState(initialBloodPressure || "");
  const [nextVisit, setNextVisit] = useState("");
  const [generalNotes, setGeneralNotes] = useState("");
  const [medications, setMedications] = useState<MedicationInput[]>([makeMedication()]);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  function addMedication() {
    setMedications(m => [...m, makeMedication()]);
  }
  function removeMedication(id: string) {
    setMedications(m => m.filter(x => x.id !== id));
  }
  function updateMedication(id: string, patch: Partial<MedicationInput>) {
    setMedications(m => m.map(x => (x.id === id ? { ...x, ...patch } : x)));
  }

  async function submit() {
    setError(null);
    const anyMed = medications.some(m => m.name.trim());
    if (!anyMed && !generalNotes.trim()) {
      setError("Add at least one medication or general notes.");
      return;
    }
    const state: PrescriptionBuilderState = {
      appointmentId,
      patientName,
      weight,
      bloodPressure,
      nextVisit,
      generalNotes,
      medications
    };
    const text = buildPrescriptionText(state);
    setSaving(true);
    try {
      const created = await createPrescription({
        appointmentId,
        text,
        weight,
        bloodPressure,
        nextVisit
      });
      onCreated({ id: created.id, text });
    } catch (e: any) {
      setError(e.message || "Failed to save prescription");
    } finally {
      setSaving(false);
    }
  }

  return (
    <form
      className="rx-form"
      onSubmit={(e) => {
        e.preventDefault();
        if (!saving) submit();
      }}
    >
      <section className="rx-section rx-section--panel">
        <div className="rx-patient-bar">
          <div className="rx-patient-bar__id">
            <span className="rx-chip-label">Patient</span>
            <span className="rx-chip-value">{patientName}</span>
          </div>
          <div className="rx-patient-bar__id">
            <span className="rx-chip-label">Appt ID</span>
            <span className="rx-chip-value">{appointmentId}</span>
          </div>
        </div>

        <div className="rx-grid rx-grid--vitals">
          <label className="rx-field">
            <span className="rx-field__label">Weight</span>
            <input
              className="rx-input"
              value={weight}
              placeholder="62kg"
              onChange={(e) => setWeight(e.target.value)}
            />
          </label>
          <label className="rx-field">
            <span className="rx-field__label">Blood Pressure</span>
            <input
              className="rx-input"
              value={bloodPressure}
              placeholder="120/80"
              onChange={(e) => setBloodPressure(e.target.value)}
            />
          </label>
          <label className="rx-field">
            <span className="rx-field__label">Next Visit</span>
            <input
              type="date"
              className="rx-input"
              value={nextVisit}
              onChange={(e) => setNextVisit(e.target.value)}
            />
          </label>
        </div>
      </section>

      <section className="rx-section rx-section--header-line">
        <div className="rx-section__header">
          <h3 className="rx-section__title">Medications</h3>
          <button
            type="button"
            className="rx-btn rx-btn--subtle"
            onClick={addMedication}
          >
            + Add Medication
          </button>
        </div>
      </section>

      {medications.map((m, idx) => (
        <article key={m.id} className="rx-med-block">
          <div className="rx-med-block__top">
            <h4 className="rx-med-block__title">Medication #{idx + 1}</h4>
            {medications.length > 1 && (
              <button
                type="button"
                className="rx-btn rx-btn--icon-danger"
                aria-label={`Delete medication ${idx + 1}`}
                onClick={() => removeMedication(m.id)}
              >
                ✕
              </button>
            )}
          </div>
          <div className="rx-grid rx-grid--med">
            <label className="rx-field rx-field--span2">
              <span className="rx-field__label">Medication Name</span>
              <input
                className="rx-input"
                value={m.name}
                placeholder="Type medication..."
                onChange={(e) => updateMedication(m.id, { name: e.target.value })}
              />
            </label>
            <label className="rx-field">
              <span className="rx-field__label">Dosage</span>
              <input
                className="rx-input"
                value={m.dosage}
                placeholder="500mg"
                onChange={(e) => updateMedication(m.id, { dosage: e.target.value })}
              />
            </label>
            <label className="rx-field">
              <span className="rx-field__label">Route</span>
              <select
                className="rx-input"
                value={m.route}
                onChange={(e) => updateMedication(m.id, { route: e.target.value })}
              >
                <option>Oral</option>
                <option>IV</option>
                <option>IM</option>
                <option>SC</option>
                <option>Topical</option>
                <option>Inhalation</option>
                <option>Sublingual</option>
                <option>Buccal</option>
              </select>
            </label>
            <label className="rx-field">
              <span className="rx-field__label">Frequency</span>
              <input
                className="rx-input"
                value={m.frequency}
                placeholder="Twice daily"
                onChange={(e) => updateMedication(m.id, { frequency: e.target.value })}
              />
            </label>
            <div className="rx-field rx-field--duration">
              <span className="rx-field__label">Duration</span>
              <div className="rx-duration-row">
                <input
                  type="number"
                  min={0}
                  className="rx-input rx-input--number"
                  value={m.durationDays}
                  placeholder="30"
                  onChange={(e) =>
                    updateMedication(m.id, { durationDays: Number(e.target.value) })
                  }
                />
                <span className="rx-duration-unit">Days</span>
              </div>
            </div>
          </div>

            <label className="rx-field">
            <span className="rx-field__label">Special Instructions</span>
            <textarea
              className="rx-textarea"
              rows={3}
              placeholder="Take after meals..."
              value={m.instructions}
              onChange={(e) => updateMedication(m.id, { instructions: e.target.value })}
            />
          </label>

          <div className="rx-refills-row">
            <label className="rx-toggle">
              <input
                type="checkbox"
                checked={m.allowRefills}
                onChange={(e) => updateMedication(m.id, { allowRefills: e.target.checked })}
              />
              <span className="rx-toggle__fake" />
              <span className="rx-toggle__label">Allow Refills</span>
            </label>
            {m.allowRefills && (
              <div className="rx-refills-count">
                <span className="rx-field__label">Number</span>
                <input
                  type="number"
                  min={0}
                  className="rx-input"
                  value={m.refills}
                  placeholder="0"
                  onChange={(e) =>
                    updateMedication(m.id, { refills: Number(e.target.value) })
                  }
                />
              </div>
            )}
          </div>
        </article>
      ))}

      <section className="rx-section">
        <h3 className="rx-section__title">General Advice / Notes (optional)</h3>
        <textarea
          className="rx-textarea"
          rows={5}
          placeholder="Diet, lifestyle, follow-up instructions..."
          value={generalNotes}
          onChange={(e) => setGeneralNotes(e.target.value)}
        />
      </section>

      {error && <div className="rx-error" role="alert">{error}</div>}

      <div className="rx-actions">
        <button
          type="button"
          className="rx-btn rx-btn--secondary"
          onClick={onCancel}
          disabled={saving}
        >
          Cancel
        </button>
        <button
          type="submit"
          className="rx-btn rx-btn--primary"
          disabled={saving}
        >
          {saving ? "Saving…" : "Proceed"}
        </button>
      </div>
    </form>
  );
};

export default RxBuilder;