export interface PrescriptionData {
  date: string;
  patient: string;
  id: number | string;
  wt?: string;
  bp?: string;
  nextVisit?: string;
  lines: string[];
  letterheadUrl: string; // MUST exist
  qrUrl?: string;        // OPTIONAL
  mm?: {
    date?: { top: number; right: number };
    patient?: { top: number; left: number };
    id?: { top: number; right: number };
    wt?: { top: number; left: number };
    bp?: { top: number; left: number };
    nextVisit?: { top: number; right: number };
    body?: { top: number; left: number; right: number; bottom: number };
    qr?: { bottom: number; left: number; size: number };
  };
}

/**
 * Inline printing. Renders prescription content into a dynamically created
 * hidden A4 canvas and invokes `window.print()` without creating popups.
 */
export function printPrescription(data: PrescriptionData) {
  if (!data?.letterheadUrl) {
    console.error("Error: Missing letterhead URL for prescription.");
    return;
  }

  const mm = {
    date: { top: 24, right: 18 },
    patient: { top: 42, left: 18 },
    id: { top: 42, right: 18 },
    wt: { top: 50, left: 18 },
    bp: { top: 50, left: 55 },
    nextVisit: { top: 50, right: 18 },
    body: { top: 60, left: 18, right: 18, bottom: 70 },
    qr: { bottom: 20, left: 18, size: 28 },
    ...(data.mm || {}),
  };

  const esc = (s: string) =>
    String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");

  const bodyHtml =
    data.lines?.length > 0
      ? data.lines.map(l => `<div>${esc(l)}</div>`).join("")
      : '<div style="color:#777;">(no prescription text)</div>';

  // Create a hidden canvas dynamically
  const canvas = document.createElement("div");
  canvas.className = "rx-fixed-page";
  canvas.style.display = "none"; // Ensure it's hidden during normal rendering
  canvas.innerHTML = `
    <img class="rx-bg" src="${esc(data.letterheadUrl)}" alt="Letterhead"/>
    <div class="rx-field rx-date" style="top:${mm.date.top}mm; right:${mm.date.right}mm;">
      ${esc(data.date)}
    </div>
    <div class="rx-field rx-patient" style="top:${mm.patient.top}mm; left:${mm.patient.left}mm;">
      <strong>Patient:</strong> ${esc(data.patient)}
    </div>
    <div class="rx-field rx-id" style="top:${mm.id.top}mm; right:${mm.id.right}mm;">
      <strong>ID:</strong> ${esc(String(data.id))}
    </div>
    <div class="rx-field rx-wt" style="top:${mm.wt.top}mm; left:${mm.wt.left}mm;">
      <strong>Wt:</strong> ${esc(data.wt || "N/A")}
    </div>
    <div class="rx-field rx-bp" style="top:${mm.bp.top}mm; left:${mm.bp.left}mm;">
      <strong>BP:</strong> ${esc(data.bp || "N/A")}
    </div>
    <div class="rx-field rx-next" style="top:${mm.nextVisit.top}mm; right:${mm.nextVisit.right}mm;">
      <strong>Next Visit:</strong> ${esc(data.nextVisit || "N/A")}
    </div>
    <div class="rx-field rx-body-text" style="
      top:${mm.body.top}mm;
      left:${mm.body.left}mm;
      right:${mm.body.right}mm;
      bottom:${mm.body.bottom}mm;">
      ${bodyHtml}
    </div>
    ${
      data.qrUrl
        ? `<img class="rx-qr" style="bottom:${mm.qr.bottom}mm; left:${mm.qr.left}mm; width:${mm.qr.size}mm; height:${mm.qr.size}mm;" src="${esc(
            data.qrUrl
          )}" alt="QR Code"/>`
        : ""
    }
  `;

  // Append to body for rendering during `window.print()`
  document.body.appendChild(canvas);

  // Add cleanup logic after printing
  const removeCanvas = () => {
    if (canvas.parentNode) {
      canvas.parentNode.removeChild(canvas);
    }
    window.removeEventListener("afterprint", removeCanvas);
  };

  window.addEventListener("afterprint", removeCanvas);

  // Trigger native print
  window.print();
}