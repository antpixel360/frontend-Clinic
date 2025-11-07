// Frontend schedule helpers that mirror backend rules

export type Rule =
  | { type: "weekdays"; days: number[] }      // 0=Sun..6=Sat
  | { type: "firstSunday" }
  | { type: "lastSunday" }
  | { type: "lastSaturday" }
  | { type: "secondWeekend" };                // 2nd Saturday + following Sunday

export function parseClinicRule(ruleType: string, weekdays?: string | null): Rule {
  switch (ruleType) {
    case "weekdays": {
      const days = (weekdays ?? "")
        .split(",")
        .map((s) => s.trim())
        .filter(Boolean)
        .map((s) => parseInt(s, 10))
        .filter((n) => !Number.isNaN(n) && n >= 0 && n <= 6);
      return { type: "weekdays", days };
    }
    case "firstSunday": return { type: "firstSunday" };
    case "lastSunday": return { type: "lastSunday" };
    case "lastSaturday": return { type: "lastSaturday" };
    case "secondWeekend": return { type: "secondWeekend" };
    default: return { type: "weekdays", days: [] };
  }
}

export function getAvailableDatesForMonth(rule: Rule, monthDate: Date): Set<number> {
  const y = monthDate.getFullYear();
  const m = monthDate.getMonth();
  const daysInMonth = new Date(y, m + 1, 0).getDate();
  const set = new Set<number>();

  const dow = (d: Date) => d.getDay(); // 0..6

  if (rule.type === "weekdays") {
    for (let d = 1; d <= daysInMonth; d++) {
      const dt = new Date(y, m, d);
      if (rule.days.includes(dow(dt))) set.add(d);
    }
    return set;
  }

  if (rule.type === "firstSunday") {
    const d = nthWeekdayOfMonth(y, m, 0, 1);
    if (d) set.add(d.getDate());
    return set;
  }

  if (rule.type === "lastSunday") {
    const d = lastWeekdayOfMonth(y, m, 0);
    set.add(d.getDate());
    return set;
  }

  if (rule.type === "lastSaturday") {
    const d = lastWeekdayOfMonth(y, m, 6);
    set.add(d.getDate());
    return set;
  }

  if (rule.type === "secondWeekend") {
    const sat = nthWeekdayOfMonth(y, m, 6, 2);
    if (sat) {
      set.add(sat.getDate());
      const sun = new Date(sat);
      sun.setDate(sun.getDate() + 1);
      if (sun.getMonth() === m) set.add(sun.getDate());
    }
    return set;
  }

  return set;
}

export function nextAvailableDate(rule: Rule, from: Date): Date | null {
  const start = new Date(from.getFullYear(), from.getMonth(), from.getDate());
  for (let mo = 0; mo < 18; mo++) {
    const checkMonth = new Date(start.getFullYear(), start.getMonth() + mo, 1);
    const avail = Array.from(getAvailableDatesForMonth(rule, checkMonth)).sort((a, b) => a - b);
    if (avail.length === 0) continue;
    if (mo === 0) {
      const day = avail.find((d) => d >= start.getDate());
      if (day) return new Date(start.getFullYear(), start.getMonth(), day);
    } else {
      return new Date(checkMonth.getFullYear(), checkMonth.getMonth(), avail[0]);
    }
  }
  return null;
}

function nthWeekdayOfMonth(y: number, m: number, weekday0to6: number, n: number): Date | null {
  const first = new Date(y, m, 1);
  const firstDow = first.getDay();
  const day = 1 + ((7 + weekday0to6 - firstDow) % 7) + (n - 1) * 7;
  const res = new Date(y, m, day);
  return res.getMonth() === m ? res : null;
}

function lastWeekdayOfMonth(y: number, m: number, weekday0to6: number): Date {
  const last = new Date(y, m + 1, 0);
  const lastDow = last.getDay();
  const diff = (7 + lastDow - weekday0to6) % 7;
  return new Date(y, m + 1, 0 - diff);
}