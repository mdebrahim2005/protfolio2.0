const long = new Intl.DateTimeFormat("en-GB", { dateStyle: "long", timeZone: "UTC" });
const month = new Intl.DateTimeFormat("en-GB", { month: "short", year: "numeric", timeZone: "UTC" });

// "2026-12-20" becomes "20 December 2026"
export function formatDate(date) {
  return long.format(new Date(date));
}

// "Jan 2025 to Mar 2026", or "Current" when neither date is known
export function formatPeriod(start, end) {
  if (!start) return end ? month.format(new Date(end)) : "Current";
  return `${month.format(new Date(start))} to ${end ? month.format(new Date(end)) : "now"}`;
}
