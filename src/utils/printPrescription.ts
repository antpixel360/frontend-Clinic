export interface PrescriptionData {
  date: string;
  patient: string;
  id: number | string;
  wt?: string;
  bp?: string;
  nextVisit?: string;
  lines: string[];     // prescription text lines
  letterheadUrl: string;
  qrUrl?: string;
  mm?: {               // fine-tune positions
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
 * Opens a new window, renders a precise A4 prescription, prints, then closes.
 */
export async function printPrescription(data: PrescriptionData) {
  const w = window.open('', '_blank', 'noopener,noreferrer,width=900,height=1000');
  if (!w) {
    alert('Popup blocked. Allow pop-ups for this site to print.');
    return;
  }

  // Defaults
  const mm = {
    date: { top: 24, right: 18 },
    patient: { top: 42, left: 18 },
    id: { top: 42, right: 18 },
    wt: { top: 50, left: 18 },
    bp: { top: 50, left: 55 },
    nextVisit: { top: 50, right: 18 },
    body: { top: 60, left: 18, right: 18, bottom: 70 },
    qr: { bottom: 20, left: 18, size: 28 },
    ...(data.mm || {})
  };

  const esc = (s: string) => s
    .replace(/&/g,'&amp;')
    .replace(/</g,'&lt;')
    .replace(/>/g,'&gt;');

  const bodyLines = data.lines.length
    ? data.lines.map(l => `<div>${esc(l)}</div>`).join('')
    : '<div style="color:#777;">(no prescription text)</div>';

  const html = `<!DOCTYPE html>
<html>
<head>
<meta charset="UTF-8" />
<title>Prescription</title>
<style>
  @page { size: A4; margin:0; }
  html, body {
    margin:0; padding:0;
    -webkit-print-color-adjust: exact;
    print-color-adjust: exact;
    background:#fff;
    font-family: system-ui, -apple-system, Segoe UI, Roboto, Ubuntu, sans-serif;
  }
  .sheet {
    position: relative;
    width:210mm; height:297mm;
    margin:0 auto;
    background:#fff;
    overflow:hidden;
  }
  .sheet img.bg {
    position:absolute; inset:0;
    width:210mm; height:297mm;
    object-fit:contain;
    z-index:0;
    background:#fff;
  }
  .field {
    position:absolute;
    font-size:12px;
    color:#111;
    font-weight:400;
    z-index:1;
    white-space:pre-wrap;
    line-height:1.3;
  }
  .body {
    overflow:hidden;
  }
  .qr {
    object-fit:contain;
  }
  /* Avoid page number header/footer in Chrome if user forgot to uncheck? We can't force it, but we rely on user unchecking headers/footers */
  @media print {
    body { background:#fff; }
  }
</style>
</head>
<body>
  <div class="sheet">
    <img class="bg" src="${esc(data.letterheadUrl)}" alt="letterhead" />
    <div class="field" style="top:${mm.date.top}mm; right:${mm.date.right}mm;">${esc(data.date)}</div>
    <div class="field" style="top:${mm.patient.top}mm; left:${mm.patient.left}mm;"><strong>Patient:</strong> ${esc(data.patient)}</div>
    <div class="field" style="top:${mm.id.top}mm; right:${mm.id.right}mm;"><strong>ID:</strong> ${esc(String(data.id))}</div>
    <div class="field" style="top:${mm.wt.top}mm; left:${mm.wt.left}mm;"><strong>Wt:</strong> ${esc(data.wt||'')}</div>
    <div class="field" style="top:${mm.bp.top}mm; left:${mm.bp.left}mm;"><strong>BP:</strong> ${esc(data.bp||'')}</div>
    <div class="field" style="top:${mm.nextVisit.top}mm; right:${mm.nextVisit.right}mm;"><strong>Next Visit:</strong> ${esc(data.nextVisit||'')}</div>
    <div class="field body" style="
      top:${mm.body.top}mm;
      left:${mm.body.left}mm;
      right:${mm.body.right}mm;
      bottom:${mm.body.bottom}mm;
    ">
      ${bodyLines}
    </div>
    ${data.qrUrl ? `<img class="field qr" style="bottom:${mm.qr.bottom}mm; left:${mm.qr.left}mm; width:${mm.qr.size}mm; height:${mm.qr.size}mm;" src="${esc(data.qrUrl)}" alt="QR" />` : ''}
  </div>
  <script>
    function waitImages() {
      const imgs = Array.from(document.images);
      return Promise.all(imgs.map(img => {
        if (img.complete) return Promise.resolve();
        return new Promise(res => {
          img.onload = img.onerror = () => res();
        });
      }));
    }
    waitImages().then(() => {
      setTimeout(() => {
        window.print();
        setTimeout(() => window.close(), 300);
      }, 50);
    });
  </script>
</body>
</html>`;

  w.document.open();
  w.document.write(html);
  w.document.close();
}