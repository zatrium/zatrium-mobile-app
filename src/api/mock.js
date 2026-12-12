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

export const mockStaff = [
  { id: 1, name: 'Ananya Sharma', role: 'Booth host/hostess', city: 'Delhi NCR', rate_per_day: 2500, events_done: 24, rating: 4.8, verified: true },
  { id: 2, name: 'Rohit Kapoor', role: 'Booth host/hostess', city: 'Delhi NCR', rate_per_day: 2200, events_done: 17, rating: 4.6, verified: true },
  { id: 3, name: 'Priya Mehta', role: 'Registration desk', city: 'Delhi NCR', rate_per_day: 2000, events_done: 31, rating: 4.9, verified: true },
  { id: 4, name: 'Karan Malhotra', role: 'Brand promoter', city: 'Delhi NCR', rate_per_day: 1800, events_done: 12, rating: 4.4, verified: true },
  { id: 5, name: 'Sneha Iyer', role: 'Emcee / Anchor', city: 'Mumbai', rate_per_day: 8000, events_done: 40, rating: 4.9, verified: true },
  { id: 6, name: 'Aman Verma', role: 'Photographer / Videographer', city: 'Delhi NCR', rate_per_day: 6000, events_done: 22, rating: 4.7, verified: true },
  { id: 7, name: 'Nisha Rao', role: 'Event manager', city: 'Mumbai', rate_per_day: 5000, events_done: 28, rating: 4.8, verified: true },
  { id: 8, name: 'Dev Patel', role: 'Registration desk', city: 'Mumbai', rate_per_day: 2000, events_done: 9, rating: 4.3, verified: true },
  { id: 9, name: 'Meera Joshi', role: 'Booth host/hostess', city: 'Mumbai', rate_per_day: 2400, events_done: 15, rating: 4.7, verified: true },
];

const hoursFromNow = (h) => new Date(Date.now() + h * 3600 * 1000).toISOString();

export const mockBookings = [
  {
    id: 101,
    event_name: 'Food & Beverage Expo',
    venue: 'Hall 3, Pragati Maidan',
    city: 'Delhi NCR',
    date: day(3),
    start_at: hoursFromNow(30), // inside the 48-hour window -> Fetch Contact Detail is active
    end_at: hoursFromNow(42),
    status: 'confirmed',
    payment_status: 'paid',
    total_amount: 7200,
    invoice_url: 'https://zatrium.in',
    entry_otp: '4827',
    exit_otp: '9153',
    staff: [
      { id: 1, name: 'Ananya Sharma', role: 'Booth host/hostess', status: 'checked_in', checked_in_at: '9:24 AM', booth: 'A12', contact: { name: 'Ananya Sharma', email: 'ananya.sharma@example.com', phone: '+91 98765 43210' } },
      { id: 2, name: 'Rohit Kapoor', role: 'Booth host/hostess', status: 'confirmed', booth: '', contact: { name: 'Rohit Kapoor', email: 'rohit.kapoor@example.com', phone: '+91 98111 22233' } },
      { id: 3, name: 'Priya Mehta', role: 'Registration desk', status: 'confirmed', booth: 'B-204', contact: { name: 'Priya Mehta', email: 'priya.mehta@example.com', phone: '+91 99000 11122' } },
    ],
  },
  {
    id: 102,
    event_name: 'B2B Summit',
    venue: 'Sector 62 Convention Centre',
    city: 'Delhi NCR',
    date: day(10),
    start_at: hoursFromNow(240), // too early -> button disabled with the 48-hour message
    end_at: hoursFromNow(252),
    status: 'pending',
    payment_status: 'unpaid',
    total_amount: 4000,
    invoice_url: null,
    entry_otp: null,
    exit_otp: null,
    staff: [
      { id: 4, name: 'Karan Malhotra', role: 'Brand promoter', status: 'pending', booth: '', contact: null },
      { id: 3, name: 'Priya Mehta', role: 'Registration desk', status: 'pending', booth: '', contact: null },
    ],
  },
  {
    id: 103,
    event_name: 'Brand Activation, Gurugram',
    venue: 'Cyber Hub',
    city: 'Delhi NCR',
    date: day(-12),
    start_at: hoursFromNow(-300), // event over -> button disabled with the 'event is over' message
    end_at: hoursFromNow(-288),
    status: 'completed',
    payment_status: 'paid',
    total_amount: 9000,
    invoice_url: 'https://zatrium.in',
    entry_otp: null,
    exit_otp: null,
    staff: [{ id: 1, name: 'Ananya Sharma', role: 'Booth host/hostess', status: 'checked_out', booth: 'ST102', contact: { name: 'Ananya Sharma', email: 'ananya.sharma@example.com', phone: '+91 98765 43210' } }],
  },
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
