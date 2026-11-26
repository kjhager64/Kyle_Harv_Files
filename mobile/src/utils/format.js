// "$2,500.00"-style formatting without relying on Intl being available.
export function money(value, cents = true) {
  const fixed = Math.abs(value).toFixed(cents ? 2 : 0);
  const [whole, dec] = fixed.split(".");
  const withCommas = whole.replace(/\B(?=(\d{3})+(?!\d))/g, ",");
  return `${value < 0 ? "-" : ""}$${withCommas}${dec ? "." + dec : ""}`;
}

const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];

// "2026-06-01" -> "Jun 1, 2026" (UTC, so the date never shifts by timezone)
export function prettyDate(date) {
  const d = new Date(`${date}T00:00:00Z`);
  return `${MONTHS[d.getUTCMonth()]} ${d.getUTCDate()}, ${d.getUTCFullYear()}`;
}
