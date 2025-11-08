import React, { useEffect, useState } from 'react';
import { printPrescription } from '../../utils/printPrescription';

interface PrescriptionModalProps {
  open: boolean;
  onClose: () => void;
  appointmentId: number;
  patientName: string;
  onComplete: (prescription: {
    text: string;
    wt?: string;
    bp?: string;
    nextVisitDate?: string;
  }) => Promise<void> | void;
  existing?: {
    text: string;
    wt?: string;
    bp?: string;
    nextVisitDate?: string;
    createdAt?: string;
  };
  loading?: boolean;
  error?: string | null;
}

const LETTERHEAD_URL = '/prescription/letterhead-a4.png'; // MUST exist
const QR_URL = '/prescription/qr.png'; // OPTIONAL (delete if none)

export const PrescriptionModal: React.FC<PrescriptionModalProps> = ({
  open,
  onClose,
  appointmentId,
  patientName,
  onComplete,
  existing,
  loading = false,
  error = null
}) => {
  const [text, setText] = useState(existing?.text || '');
  const [wt, setWt] = useState(existing?.wt || '');
  const [bp, setBp] = useState(existing?.bp || '');
  const [nextVisitDate, setNextVisitDate] = useState(existing?.nextVisitDate || '');
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (open) {
      setText(existing?.text || '');
      setWt(existing?.wt || '');
      setBp(existing?.bp || '');
      setNextVisitDate(existing?.nextVisitDate || '');
    }
  }, [open, existing]);

  if (!open) return null;

  const valid = text.trim().length > 0;

  async function handleSaveComplete() {
    if (!valid) return;
    setSaving(true);
    try {
      await onComplete({ text, wt, bp, nextVisitDate });
      onClose();
    } catch (e) {
      console.error('Prescription save failed', e);
    } finally {
      setSaving(false);
    }
  }

  function handlePrint() {
    if (!valid) return;
    printPrescription({
      date: new Date().toLocaleDateString(),
      patient: patientName,
      id: appointmentId,
      wt, bp,
      nextVisit: nextVisitDate,
      lines: text.split('\n'),
      letterheadUrl: LETTERHEAD_URL,
      qrUrl: QR_URL,
      mm: {
        date: { top: 24, right: 18 },
        patient: { top: 42, left: 18 },
        id: { top: 42, right: 18 },
        wt: { top: 50, left: 18 },
        bp: { top: 50, left: 55 },
        nextVisit: { top: 50, right: 18 },
        body: { top: 60, left: 18, right: 18, bottom: 70 },
        qr: { bottom: 20, left: 18, size: 28 }
      }
    });
  }

  return (
    <div className="prescription-modal__overlay" role="dialog" aria-modal="true">
      <div className="prescription-modal">
        <header className="prescription-modal__header">
          <h2 className="prescription-modal__title">Prescription</h2>
          <button
            className="prescription-modal__close"
            onClick={onClose}
            aria-label="Close"
            disabled={saving || loading}
          >
            ×
          </button>
        </header>

        <div className="prescription-modal__meta">
          <div><strong>Patient:</strong> {patientName}</div>
          <div><strong>Appointment ID:</strong> {appointmentId}</div>
        </div>

        {error && <div className="prescription-modal__error">{error}</div>}

        <div className="prescription-modal__form">
          <div className="prescription-modal__row">
            <label className="prescription-modal__label">Wt</label>
            <input
              className="prescription-modal__input small"
              value={wt}
              onChange={e => setWt(e.target.value)}
              placeholder="e.g. 62kg"
            />
            <label className="prescription-modal__label">BP</label>
            <input
              className="prescription-modal__input small"
              value={bp}
              onChange={e => setBp(e.target.value)}
              placeholder="e.g. 120/80"
            />
            <label className="prescription-modal__label">Next Visit</label>
            <input
              type="date"
              className="prescription-modal__input"
              value={nextVisitDate}
              onChange={e => setNextVisitDate(e.target.value)}
            />
          </div>

          <label className="prescription-modal__label block mt-4">Medicines / Notes</label>
          <textarea
            className="prescription-modal__textarea"
            value={text}
            onChange={e => setText(e.target.value)}
            placeholder="Write medicines, dosage, instructions..."
            rows={14}
          />
        </div>

        <footer className="prescription-modal__footer">
          <button
            className="btn-view alt"
            onClick={onClose}
            disabled={saving || loading}
          >
            Cancel
          </button>
          <button
            className="btn-view"
            onClick={handleSaveComplete}
            disabled={!valid || saving || loading}
          >
            {saving ? 'Saving…' : 'Save & Complete'}
          </button>
            <button
              className="btn-view"
              onClick={handlePrint}
              disabled={!valid}
            >
              Print
            </button>
        </footer>
      </div>
    </div>
  );
};

export default PrescriptionModal;