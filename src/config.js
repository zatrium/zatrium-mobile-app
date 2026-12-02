//  Zatrium app config, edit this file before connecting the API

// true  -> app runs on mock data, no backend needed
// false -> app talks to the real Django API
export const USE_MOCK = true;

// TODO: put the real Django backend base URL here (no trailing slash)
export const API_BASE_URL = 'https://api.example.com/api';

// TODO: adjust the paths to match Django's urls.py.
// Defaults follow common Django REST Framework + SimpleJWT conventions.
export const ENDPOINTS = {
  login: '/auth/login/', // POST {phone/email, password} -> {access, refresh, user}
  register: '/auth/register/', // POST -> {access, refresh, user}
  refresh: '/auth/token/refresh/', // POST {refresh} -> {access}
  me: '/auth/me/', // GET / PATCH

  requirements: '/requirements/', // GET list, POST create
  staffList: '/staff/', // GET ?role=&city=&date=
  bookings: '/bookings/', // GET list, POST create
  bookingDetail: (id) => `/bookings/${id}/`,
  bookingPay: (id) => `/bookings/${id}/pay/`, // POST -> payment order (Razorpay etc.)

  jobs: '/jobs/', // GET (staff) available assignments
  jobApply: (id) => `/jobs/${id}/confirm/`, // POST
  myAssignments: '/assignments/', // GET (staff)
  assignmentDetail: (id) => `/assignments/${id}/`,
  payouts: '/payouts/', // GET (staff)

  profilePhoto: '/auth/me/photo/', // POST multipart {photo} -> {photo_url}
  payoutMethod: '/staff/payout-method/', // POST {method:'upi'|'bank', ...}
  identityStart: '/staff/identity/start/', // POST {aadhaar_name} -> {status} or {url} (DigiLocker redirect)
  introVideo: '/staff/intro-video/', // POST multipart {video} -> {status:'in_review'}
  diaryPhotos: '/staff/job-diary/', // POST multipart {photo} -> {id, url}
  diaryPhoto: (id) => `/staff/job-diary/${id}/`, // DELETE
};

// Limits shown on the media screens (same as the web app)
export const MEDIA_LIMITS = { diaryMax: 10, diaryMaxMB: 5, videoMinSec: 15, videoMaxSec: 40 };

export const CITIES = ['Delhi NCR', 'Mumbai'];

export const ROLES = [
  'Booth host/hostess',
  'Registration desk',
  'Photographer / Videographer',
  'Brand promoter',
  'Event manager',
  'Emcee / Anchor',
];

export const EVENT_TYPES = [
  'Exhibitions',
  'Trade shows',
  'Corporate meetings',
  'Networking events',
  'Conferences',
  'Food & beverage expos',
  'B2B summits',
  'Brand activations',
  'Product launches',
  'Award nights',
  'Seminars & workshops',
  'College fests',
];

// Cities a staff member can say they are open to work in (profile setup -> Location preference).
// Hirers can book only in the live cities (CITIES) for now.
export const WORK_CITIES = [
  'Ahmedabad', 'Bengaluru', 'Chandigarh', 'Chennai', 'Coimbatore', 'Delhi-NCR',
  'Goa', 'Hyderabad', 'Jaipur', 'Kochi', 'Kolkata', 'Lucknow', 'Ludhiana',
  'Mumbai', 'Nagpur', 'Pune', 'Surat', 'Udaipur', 'Vadodara',
];

// Roles for staff, grouped (profile setup -> "What do you do on site?").
// NOTE: the hirer side still uses the shorter ROLES list above; unify both once the backend taxonomy is final.
export const ROLE_CATEGORIES = [
  {
    title: 'Hosting & Guest Services',
    text: 'Front-of-house staff who welcome and guide guests.',
    roles: ['Host/Hostess', 'Receptionist', 'Emcee/Anchor', 'Registration Staff', 'Ushers'],
  },
  {
    title: 'Event Operations',
    text: 'On-ground support, coordination and floor management.',
    roles: ['Service Boys/Helpers/Runner', 'Event Coordinators and Floor Managers'],
  },
  {
    title: 'Catering & Hospitality',
    text: 'Food preparation and guest service.',
    roles: ['Chef', 'Catering and Hospitality Staff'],
  },
  {
    title: 'Language Services',
    text: '',
    roles: [
      'Arabic Interpreter', 'Chinese Interpreter', 'German Interpreter', 'Japanese Interpreter',
      'Korean Interpreter', 'Spanish Interpreter', 'Translator',
    ],
  },
  {
    title: 'Photography & Videography',
    text: 'Event photo and video coverage.',
    roles: ['Photographers', 'Videographers'],
  },
  {
    title: 'Entertainment',
    text: 'Live performers and artists.',
    roles: [
      'DJ - Disc jockey', 'Guitarist', 'Harmonium player', 'Pianist', 'Saxophonist', 'Singer',
      'Sitarist', 'Tabla player', 'Violinist', 'Artists/Performers',
    ],
  },
  {
    title: 'Promotions & Brand Activation',
    text: 'Brand promotion and product demonstration.',
    roles: ['Brand Promoters and Product Demonstrators'],
  },
];

export const LANGUAGES = [
  'English', 'Hindi', 'Tamil', 'Telugu', 'Kannada', 'Malayalam', 'Marathi', 'Bengali', 'Gujarati',
  'Punjabi', 'Urdu', 'Odia', 'Assamese', 'Konkani', 'Nepali', 'Sindhi', 'Kashmiri', 'Rajasthani',
  'Arabic', 'Chinese', 'French', 'German', 'Italian', 'Japanese', 'Korean', 'Portuguese', 'Russian', 'Spanish', 'Thai',
];

// Levels with the one-line explanation shown on the "Add a language" screen.
export const LANGUAGE_LEVELS = [
  { key: 'Native', text: 'I can host the whole stall in this language' },
  { key: 'Fluent', text: 'I can handle sales talk and complaints' },
  { key: 'Conversational', text: 'I can greet, explain the product, and call a colleague if it gets technical' },
  { key: 'Basic', text: 'Greetings and simple directions only' },
];
