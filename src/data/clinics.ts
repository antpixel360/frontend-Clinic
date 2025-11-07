export type ClinicRule =
  | { type: "weekdays"; days: number[] } // 0=Sun..6=Sat
  | { type: "firstSunday" }
  | { type: "lastSunday" }
  | { type: "lastSaturday" }
  | { type: "secondWeekend" }; // 2nd Saturday + following Sunday

export type ClinicInfo = {
  id: string;
  clinic: string;
  location: string;
  scheduleLabel: string; // e.g., "Mon, Wed, Fri. 9:00 AM – 4:00 PM"
  rule: ClinicRule;
};

export const CLINICS: ClinicInfo[] = [
  {
    id: "kims",
    clinic: "KIMS Hospital",
    location: "Bhubaneswar",
    scheduleLabel: "Mon, Wed, Fri · 9:00 AM – 4:00 PM",
    rule: { type: "weekdays", days: [1, 3, 5] }, // Mon, Wed, Fri
  },
  {
    id: "neuron",
    clinic: "Neuron Brain & Spine Clinic",
    location: "Chandrasekharpur, Bhubaneswar",
    scheduleLabel: "Every Tuesday & Thursday · 6:30 PM – 9:30 PM",
    rule: { type: "weekdays", days: [2, 4] }, // Tue, Thu
  },
  {
    id: "astha",
    clinic: "Astha Diagnostics",
    location: "Midnapore, West Bengal",
    scheduleLabel: "2nd Saturday & Sunday (Every Month) · 9:00 AM – 5:00 PM",
    rule: { type: "secondWeekend" },
  },
  {
    id: "healthzone",
    clinic: "The Health Zone",
    location: "Balasore",
    scheduleLabel: "Last Sunday (Every Month) · 9:00 AM – 2:00 PM",
    rule: { type: "lastSunday" },
  },
  {
    id: "rameswar",
    clinic: "Rameswar Clinic",
    location: "Angul, Odisha",
    scheduleLabel: "1st Sunday (Every Month) · 9:00 AM – 1:00 PM",
    rule: { type: "firstSunday" },
  },
  {
    id: "apollo",
    clinic: "Apollo Diagnostics",
    location: "Keshiyari More Rail Gate, Belda, West Bengal",
    scheduleLabel: "Last Saturday (Every Month) · 9:00 AM – 2:00 PM",
    rule: { type: "lastSaturday" },
  },
];

// Helpers for rules
export function getAvailableDatesForMonth(rule: ClinicRule, month: Date): Set<number> {
  // month is any date in the target month
  const y = month.getFullYear();
  const m = month.getMonth();
  const daysInMonth = new Date(y, m + 1, 0).getDate();
  const available = new Set<number>();

  const weekday = (d: Date) => d.getDay();

  if (rule.type === "weekdays") {
    for (let d = 1; d <= daysInMonth; d++) {
      const dt = new Date(y, m, d);
      if (rule.days.includes(weekday(dt))) available.add(d);
    }
    return available;
  }

  if (rule.type === "firstSunday") {
    const firstSunday = nthWeekdayOfMonth(y, m, 0, 1);
    if (firstSunday) available.add(firstSunday.getDate());
    return available;
  }

  if (rule.type === "lastSunday") {
    const last = lastWeekdayOfMonth(y, m, 0);
    available.add(last.getDate());
    return available;
  }

  if (rule.type === "lastSaturday") {
    const last = lastWeekdayOfMonth(y, m, 6);
    available.add(last.getDate());
    return available;
  }

  if (rule.type === "secondWeekend") {
    const secondSat = nthWeekdayOfMonth(y, m, 6, 2);
    if (secondSat) {
      available.add(secondSat.getDate()); // Saturday
      const next = new Date(secondSat);
      next.setDate(next.getDate() + 1);
      if (next.getMonth() === m) available.add(next.getDate()); // Sunday
    }
    return available;
  }

  return available;
}

function nthWeekdayOfMonth(y: number, m: number, weekday: number, n: number): Date | null {
  // weekday: 0=Sun..6=Sat
  const firstOfMonth = new Date(y, m, 1);
  const firstWeekday = firstOfMonth.getDay();
  const day = 1 + ((7 + weekday - firstWeekday) % 7) + (n - 1) * 7;
  const result = new Date(y, m, day);
  return result.getMonth() === m ? result : null;
}

function lastWeekdayOfMonth(y: number, m: number, weekday: number): Date {
  const lastOfMonth = new Date(y, m + 1, 0);
  const lastWeekday = lastOfMonth.getDay();
  const diff = (7 + lastWeekday - weekday) % 7;
  return new Date(y, m + 1, 0 - diff);
}