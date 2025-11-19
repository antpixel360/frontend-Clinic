import type { MedicationInput, PrescriptionBuilderState } from "./prescription";

/**
 * Build the multiline text saved to backend (prescription.text).
 * Adjust format lines as you like; keep consistent for PDF readability.
 */
export function buildPrescriptionText(state: PrescriptionBuilderState): string {
  const lines: string[] = [];

  lines.push(`Patient: ${state.patientName}`);
  if (state.weight || state.bloodPressure) {
    lines.push(
      `Vitals: Wt=${state.weight || "N/A"} | BP=${state.bloodPressure || "N/A"}`
    );
  }
  if (state.nextVisit) {
    lines.push(`Next Visit: ${state.nextVisit}`);
  }
  lines.push(`Date: ${new Date().toLocaleDateString()}`);
  lines.push(""); // blank line

  if (state.medications.length === 0) {
    lines.push("(No medications entered)");
  } else {
    lines.push("Medications:");
    state.medications.forEach((m: { instructions: string; }, idx: number) => {
      lines.push(formatMedication(m, idx));
      if (m.instructions?.trim()) {
        lines.push(`   Instructions: ${m.instructions.trim()}`);
      }
    });
  }

  if (state.generalNotes?.trim()) {
    lines.push("");
    lines.push("General Advice:");
    state.generalNotes.trim().split(/\r?\n/).forEach((l: string) => lines.push(l));
  }

  return lines.join("\n");
}

function formatMedication(m: MedicationInput, idx: number): string {
  const parts: string[] = [];
  parts.push(`${idx + 1}) ${m.name || "(Unnamed)"}`);
  if (m.dosage) parts.push(m.dosage);
  if (m.route) parts.push(`Route: ${m.route}`);
  if (m.frequency) parts.push(`Freq: ${m.frequency}`);
  if (m.durationDays) parts.push(`Duration: ${m.durationDays} days`);
  if (m.allowRefills) {
    parts.push(`Refills: ${m.refills > 0 ? m.refills : 0}`);
  } else {
    parts.push("Refills: None");
  }
  return parts.join(" | ");
}