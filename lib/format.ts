const MONTHS = [
  "Jan",
  "Feb",
  "Mar",
  "Apr",
  "May",
  "Jun",
  "Jul",
  "Aug",
  "Sep",
  "Oct",
  "Nov",
  "Dec",
];

export function formatDate(value: string): string {
  const iso = value.match(/^(\d{4})[-/](\d{1,2})[-/](\d{1,2})/);
  const indian = value.match(/^(\d{1,2})[-/](\d{1,2})[-/](\d{4})$/);
  const parts = iso
    ? [iso[1], iso[2], iso[3]]
    : indian
      ? [indian[3], indian[2], indian[1]]
      : null;
  if (!parts) return value || "Not available";
  const [y, m, d] = parts.map(Number);
  return MONTHS[m - 1] ? `${d} ${MONTHS[m - 1]} ${y}` : value;
}
export function formatCapital(value: number | null): string {
  if (value === null || Number.isNaN(value)) return "Not available";
  const show = (n: number) =>
    n.toLocaleString("en-IN", { maximumFractionDigits: 2 });
  if (value >= 1e7) return `₹${show(value / 1e7)} Cr`;
  if (value >= 1e5) return `₹${show(value / 1e5)} L`;
  return `₹${show(value)}`;
}
