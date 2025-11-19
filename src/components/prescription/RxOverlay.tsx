import React, { useEffect } from "react";
import { createPortal } from "react-dom";
import RxBuilder from "./RxBuilder";
import "../../styles/prescription.css";

export interface RxOverlayProps {
  open: boolean;
  onClose: () => void;
  appointmentId: number;
  patientName: string;
  initialWeight?: string;
  initialBloodPressure?: string;
}

const modalRoot = typeof document !== "undefined" ? document.body : null;

const RxOverlay: React.FC<RxOverlayProps> = ({
  open,
  onClose,
  appointmentId,
  patientName,
  initialWeight,
  initialBloodPressure,
}) => {
  useEffect(() => {
    if (!open) return;
    document.body.classList.add("no-scroll");
    return () => document.body.classList.remove("no-scroll");
  }, [open]);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => { if (e.key === "Escape") onClose(); };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open, onClose]);

  if (!open || !modalRoot) return null;

  return createPortal(
    <div className="rx-overlay" role="dialog" aria-modal="true" onClick={onClose}>
      <div className="rx-modal rx-root" onClick={(e) => e.stopPropagation()}>
        <header className="rx-modal__header">
          <h2 className="rx-modal__title">Create Prescription</h2>
          <button type="button" className="rx-modal__close" aria-label="Close" onClick={onClose}>×</button>
        </header>
        <div className="rx-modal__body">
          <RxBuilder
            appointmentId={appointmentId}
            patientName={patientName}
            initialWeight={initialWeight}
            initialBloodPressure={initialBloodPressure}
            onCreated={(p) => { window.open(`/api/prescriptions/${p.id}/pdf`, "_blank"); onClose(); }}
            onCancel={onClose}
          />
        </div>
      </div>
    </div>,
    modalRoot
  );
};

export default RxOverlay;