// Rules from the "Staff Contact Disclosure & Event Coordination" FRD.
// The backend must enforce the same rules; the app only decides what to show.

export const BOOTH_RE = /^[A-Za-z0-9&\-/]{0,10}$/; // letters, digits, & - /  (max 10)
export const BOOTH_ERROR = 'Use up to 10 letters, numbers, & - or /';

export const CONTACT_MSG = {
  early: 'Contact details can be fetched only within 48 hours before the booking start date.',
  over: 'The event is over. The contact details are not available now',
  ineligible: 'Contact details are available only for staff who accepted the offer.',
};

const ACCEPTED = ['confirmed', 'checked_in', 'checked_out'];
const HOURS_48 = 48 * 60 * 60 * 1000;

// state: 'ok' (button active) | 'early' | 'over' | 'ineligible'
export function contactState(staff, booking, now = new Date()) {
  if (!staff || !ACCEPTED.includes(staff.status)) return { state: 'ineligible', message: CONTACT_MSG.ineligible };
  const start = new Date(staff.start_at || booking.start_at).getTime();
  const end = new Date(staff.end_at || booking.end_at).getTime();
  const t = now.getTime();
  if (Number.isFinite(end) && t > end) return { state: 'over', message: CONTACT_MSG.over };
  if (Number.isFinite(start) && t < start - HOURS_48) return { state: 'early', message: CONTACT_MSG.early };
  return { state: 'ok', message: '' };
}
