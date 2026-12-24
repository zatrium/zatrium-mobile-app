// Mock data, shown in the app when USE_MOCK = true.
// Same shape we expect from Django (snake_case).
import { toISODate } from '../utils/format';

const day = (n) => {
  const d = new Date();
  d.setDate(d.getDate() + n);
  return toISODate(d);
};

const delay = (ms = 450) => new Promise((r) => setTimeout(r, ms));
export const wait = delay;

const hoursFromNow = (h) => new Date(Date.now() + h * 3600 * 1000).toISOString();

// Events of the hirer ("My events")
export const mockEvents = [
  { id: 1, name: 'Food & Beverage Expo', venue: 'Hall 3, Pragati Maidan', city: 'Delhi NCR', date: day(3), days: 3 },
  { id: 2, name: 'B2B Summit', venue: 'Sector 62 Convention Centre, Noida', city: 'Delhi NCR', date: day(10), days: 1 },
  { id: 3, name: 'Mumbai Retail Forum', venue: 'Jio World Convention Centre, Mumbai', city: 'Mumbai', date: day(24), days: 2 },
  { id: 4, name: 'Brand Activation, Gurugram', venue: 'Cyber Hub, Gurugram', city: 'Delhi NCR', date: day(-12), days: 1 },
];

const LANG = (...l) => l;
export const mockStaff = [
  { id: 1, name: 'Ananya Sharma', role: 'Booth host/hostess', city: 'Delhi NCR', rate_per_day: 2500, events_done: 24, rating: 4.8, verified: true, photo_url: null, languages: LANG('English', 'Hindi'), about: 'Guest reception, enquiries and visitor handling at large trade shows.' },
  { id: 2, name: 'Rohit Kapoor', role: 'Booth host/hostess', city: 'Delhi NCR', rate_per_day: 2200, events_done: 17, rating: 4.6, verified: true, photo_url: null, languages: LANG('English', 'Hindi', 'Punjabi'), about: 'Booth hosting and lead capture for B2B exhibitions.' },
  { id: 3, name: 'Priya Mehta', role: 'Registration desk', city: 'Delhi NCR', rate_per_day: 2000, events_done: 31, rating: 4.9, verified: true, photo_url: null, languages: LANG('English', 'Hindi'), about: 'Delegate registration, badge printing and queue management.' },
  { id: 4, name: 'Karan Malhotra', role: 'Brand promoter', city: 'Delhi NCR', rate_per_day: 1800, events_done: 12, rating: 4.4, verified: true, photo_url: null, languages: LANG('English', 'Hindi'), about: 'Product demonstrations and on-ground brand activations.' },
  { id: 5, name: 'Sneha Iyer', role: 'Emcee / Anchor', city: 'Mumbai', rate_per_day: 8000, events_done: 40, rating: 4.9, verified: true, photo_url: null, languages: LANG('English', 'Hindi', 'Marathi', 'Tamil'), about: 'Experienced emcee for conferences, award nights and launches.' },
  { id: 6, name: 'Aman Verma', role: 'Photographer / Videographer', city: 'Delhi NCR', rate_per_day: 6000, events_done: 22, rating: 4.7, verified: true, photo_url: null, languages: LANG('English', 'Hindi'), about: 'Event photography and same-day highlight videos.' },
  { id: 7, name: 'Nisha Rao', role: 'Event manager', city: 'Mumbai', rate_per_day: 5000, events_done: 28, rating: 4.8, verified: true, photo_url: null, languages: LANG('English', 'Hindi', 'Kannada'), about: 'Floor management and vendor coordination for multi-day events.' },
  { id: 8, name: 'Dev Patel', role: 'Registration desk', city: 'Mumbai', rate_per_day: 2000, events_done: 9, rating: 4.3, verified: true, photo_url: null, languages: LANG('English', 'Hindi', 'Gujarati'), about: 'Registration and visitor check-in.' },
  { id: 9, name: 'Meera Joshi', role: 'Booth host/hostess', city: 'Mumbai', rate_per_day: 2400, events_done: 15, rating: 4.7, verified: true, photo_url: null, languages: LANG('English', 'Hindi', 'Marathi'), about: 'Booth hosting and visitor engagement.' },
];

// One booking = one staff member for one event.
// status: waiting | payment_due | confirmed | completed | cancelled
const st = (id, status, extra = {}) => {
  const s = mockStaff.find((x) => x.id === id);
  return { id: s.id, name: s.name, role: s.role, status, booth: '', contact: { name: s.name, email: `${s.name.split(' ')[0].toLowerCase()}@example.com`, phone: '+91 98765 43210' }, ...extra };
};

export const mockBookings = [
  {
    id: 101, ref: 'ZAT-BK-27101', event_id: 1, event_name: 'Food & Beverage Expo', venue: 'Hall 3, Pragati Maidan', city: 'Delhi NCR',
    date: day(3), days: 3, start_at: hoursFromNow(30), end_at: hoursFromNow(102), rate_per_day: 2500, total_amount: 7500,
    status: 'confirmed', payment_status: 'paid', requested_at: hoursFromNow(-80),
    payment: { txn_ref: 'TXN2026120400117', paid_on: hoursFromNow(-60), method: 'UPI', receipt_url: null },
    entry_otp: '4827', exit_otp: '9153', staff: [st(1, 'confirmed', { booth: 'A12' })],
  },
  {
    id: 102, ref: 'ZAT-BK-27102', event_id: 2, event_name: 'B2B Summit', venue: 'Sector 62 Convention Centre, Noida', city: 'Delhi NCR',
    date: day(10), days: 1, start_at: hoursFromNow(240), end_at: hoursFromNow(252), rate_per_day: 1800, total_amount: 1800,
    status: 'waiting', payment_status: 'unpaid', requested_at: hoursFromNow(-5), payment: null, entry_otp: null, exit_otp: null, staff: [st(4, 'pending')],
  },
  {
    id: 103, ref: 'ZAT-BK-27103', event_id: 2, event_name: 'B2B Summit', venue: 'Sector 62 Convention Centre, Noida', city: 'Delhi NCR',
    date: day(10), days: 1, start_at: hoursFromNow(240), end_at: hoursFromNow(252), rate_per_day: 2000, total_amount: 2000,
    status: 'payment_due', payment_status: 'unpaid', requested_at: hoursFromNow(-20), payment: null, entry_otp: null, exit_otp: null, staff: [st(3, 'pending')],
  },
  {
    id: 104, ref: 'ZAT-BK-27104', event_id: 4, event_name: 'Brand Activation, Gurugram', venue: 'Cyber Hub, Gurugram', city: 'Delhi NCR',
    date: day(-12), days: 1, start_at: hoursFromNow(-300), end_at: hoursFromNow(-288), rate_per_day: 2500, total_amount: 2500,
    status: 'completed', payment_status: 'paid', requested_at: hoursFromNow(-420),
    payment: { txn_ref: 'TXN2026111100842', paid_on: hoursFromNow(-400), method: 'Card', receipt_url: null },
    entry_otp: null, exit_otp: null, staff: [st(1, 'checked_out', { booth: 'ST102' })],
  },
  {
    id: 105, ref: 'ZAT-BK-27105', event_id: 3, event_name: 'Mumbai Retail Forum', venue: 'Jio World Convention Centre, Mumbai', city: 'Mumbai',
    date: day(24), days: 2, start_at: hoursFromNow(576), end_at: hoursFromNow(600), rate_per_day: 2400, total_amount: 4800,
    status: 'cancelled', payment_status: 'unpaid', requested_at: hoursFromNow(-100), payment: null, entry_otp: null, exit_otp: null, staff: [st(9, 'cancelled')],
  },
];

// Saved staff, always for one event: { id, staff_id, event_id }
export const mockShortlist = [{ id: 1, staff_id: 3, event_id: 1 }];

export const mockNotifications = [
  { id: 1, title: 'Payment received and booking confirmed', text: 'Food & Beverage Expo · Ananya Sharma', booking_id: 101, created_at: hoursFromNow(-60), read: true },
  { id: 2, title: 'Staff accepted your request', text: 'B2B Summit · Priya Mehta', booking_id: 103, created_at: hoursFromNow(-20), read: false },
  { id: 3, title: 'Booking request submitted', text: 'B2B Summit · Karan Malhotra', booking_id: 102, created_at: hoursFromNow(-5), read: false },
];

export const mockJobs = [
  { id: 201, event_name: 'B2B Summit', venue: 'Sector 62, Noida', city: 'Delhi NCR', date: day(10), role: 'Registration desk', pay: 2000, status: 'open' },
  { id: 202, event_name: 'Brand Activation', venue: 'Cyber Hub, Gurugram', city: 'Delhi NCR', date: day(17), role: 'Brand promoter', pay: 1800, status: 'open' },
  { id: 203, event_name: 'Auto Expo Preview', venue: 'Bharat Mandapam', city: 'Delhi NCR', date: day(21), role: 'Booth host/hostess', pay: 2500, status: 'open' },
];

export const mockAssignments = [
  {
    id: 301,
    event_name: 'Food & Beverage Expo',
    venue: 'Hall 3, Pragati Maidan',
    city: 'Delhi NCR',
    date: day(3),
    role: 'Booth host/hostess',
    pay: 2500,
    status: 'confirmed', // confirmed | checked_in | completed
    entry_otp: '4827',
    exit_otp: '9153',
    checked_in_at: null,
    checked_out_at: null,
  },
  {
    id: 302,
    event_name: 'Brand Activation, Gurugram',
    venue: 'Cyber Hub',
    city: 'Delhi NCR',
    date: day(-12),
    role: 'Booth host/hostess',
    pay: 2500,
    status: 'completed',
    entry_otp: null,
    exit_otp: null,
    checked_in_at: '9:10 AM',
    checked_out_at: '6:02 PM',
  },
];

export const mockPayouts = [
  { id: 1, event_name: 'Brand Activation, Gurugram', date: day(-12), amount: 2500, status: 'paid', paid_on: day(-10) },
  { id: 2, event_name: 'College Fest Expo', date: day(-30), amount: 2000, status: 'paid', paid_on: day(-28) },
  { id: 3, event_name: 'Food & Beverage Expo', date: day(3), amount: 2500, status: 'upcoming', paid_on: null },
];

export const nextId = (() => {
  let n = 1000;
  return () => ++n;
})();
