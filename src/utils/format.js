const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
const DAYS = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];

// "2026-10-17" -> Date (local, without timezone shift)
export function parseISODate(iso) {
  const [y, m, d] = String(iso).slice(0, 10).split('-').map(Number);
  return new Date(y, m - 1, d);
}

export function toISODate(date) {
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const d = String(date.getDate()).padStart(2, '0');
  return `${date.getFullYear()}-${m}-${d}`;
}

// "Sat, 17 Oct"
export function formatDate(iso) {
  if (!iso) return '';
  const dt = parseISODate(iso);
  return `${DAYS[dt.getDay()]}, ${dt.getDate()} ${MONTHS[dt.getMonth()]}`;
}

export function formatINR(amount) {
  const n = Number(amount) || 0;
  return '₹' + n.toLocaleString('en-IN');
}

export function initials(name = '') {
  return name
    .split(' ')
    .filter(Boolean)
    .slice(0, 2)
    .map((p) => p[0].toUpperCase())
    .join('');
}

// The next `count` days (for chips instead of a date picker)
export function nextDays(count = 14) {
  const out = [];
  const base = new Date();
  for (let i = 1; i <= count; i++) {
    const dt = new Date(base.getFullYear(), base.getMonth(), base.getDate() + i);
    out.push({
      iso: toISODate(dt),
      day: DAYS[dt.getDay()],
      date: dt.getDate(),
      month: MONTHS[dt.getMonth()],
    });
  }
  return out;
}
