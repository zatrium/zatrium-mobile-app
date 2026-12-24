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

// "21–23 Jan 2027" or "10 Mar 2027" (start date + number of days)
export function formatRange(iso, days = 1) {
  if (!iso) return '';
  const a = parseISODate(iso);
  const b = new Date(a.getFullYear(), a.getMonth(), a.getDate() + Math.max(1, days) - 1);
  if (b.getTime() === a.getTime()) return `${a.getDate()} ${MONTHS[a.getMonth()]} ${a.getFullYear()}`;
  if (a.getMonth() === b.getMonth() && a.getFullYear() === b.getFullYear()) return `${a.getDate()}–${b.getDate()} ${MONTHS[b.getMonth()]} ${b.getFullYear()}`;
  return `${a.getDate()} ${MONTHS[a.getMonth()]} – ${b.getDate()} ${MONTHS[b.getMonth()]} ${b.getFullYear()}`;
}

// "23 Dec 2026, 2:30 PM"
export function formatDateTime(value) {
  if (!value) return '';
  const d = new Date(value);
  if (Number.isNaN(d.getTime())) return '';
  let h = d.getHours();
  const ampm = h >= 12 ? 'PM' : 'AM';
  h = h % 12 || 12;
  return `${d.getDate()} ${MONTHS[d.getMonth()]} ${d.getFullYear()}, ${h}:${String(d.getMinutes()).padStart(2, '0')} ${ampm}`;
}

export function pluralDays(n) {
  return `${n} ${n === 1 ? 'day' : 'days'}`;
}
