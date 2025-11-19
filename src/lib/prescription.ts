export interface MedicationInput {
  id: string;                 // local uid
  name: string;
  dosage: string;
  route: string;
  frequency: string;          // e.g. "Once daily", "Twice daily", "Every 8 hours"
  durationDays: number;       // numeric duration
  allowRefills: boolean;
  refills: number;
  instructions: string;       // special instructions for this medication
}

export interface PrescriptionBuilderState {
  appointmentId: number;
  patientName: string;
  weight?: string;
  bloodPressure?: string;
  nextVisit?: string;         // yyyy-MM-dd
  generalNotes?: string;      // overall advice
  medications: MedicationInput[];
}

export interface CreatePrescriptionPayload {
  appointmentId: number;
  text: string;               // final multiline combined text
  weight?: string;
  bloodPressure?: string;
  nextVisit?: string;
}