//  Zatrium app config, edit this file before connecting the API

// The backend API is being built in parts, so there are two switches:
// USE_MOCK_ACCOUNT: login, register, tokens and /auth/me. false = real API (dev server below)
export const USE_MOCK_ACCOUNT = false;
// USE_MOCK: everything else (jobs, bookings, payouts, staff profile saves). true = mock data
export const USE_MOCK = true;
// USE_MOCK_AGENCY: "Link Agency Partner". true = demo agencies on the phone, until the backend publishes the agency API.
export const USE_MOCK_AGENCY = true;

// Test / dev server (no trailing slash). Paths below already include /api/v1.
export const API_BASE_URL = 'https://app-zatrium.fullstackconsultants.in';

// How the backend numbers weekdays in weekly_exclusions: 'monday' (Mon = 0 ... Sun = 6) or 'sunday' (Sun = 0 ... Sat = 6).
export const API_WEEK_STARTS_ON = 'sunday'; // confirmed by the backend: Sunday = 0 ... Saturday = 6

// Public prefix of auth calls, used by the 401 handler to skip token refresh for them.
export const AUTH_PUBLIC_PATHS = ['/api/v1/auth/login', '/api/v1/auth/register', '/api/v1/auth/token/refresh', '/api/v1/auth/send-otp', '/api/v1/auth/verify-otp', '/api/v1/auth/password-reset'];

export const ENDPOINTS = {
  login: '/api/v1/auth/login/', // POST {email|phone, password} -> 202 {user, requires_2fa, expires_at}
  loginSendOtp: '/api/v1/auth/login/send-otp/', // POST {phone}
  loginVerifyOtp: '/api/v1/auth/login/verify-otp/', // POST {email|phone, otp} -> {user, access, refresh}
  sendOtp: '/api/v1/auth/send-otp/', // POST {phone} (sign up: verify the mobile first)
  verifyOtp: '/api/v1/auth/verify-otp/', // POST {phone, otp}
  register: '/api/v1/auth/register/', // POST -> {user, access, refresh}
  refresh: '/api/v1/auth/token/refresh/', // POST {refresh} -> {access}
  passwordReset: '/api/v1/auth/password-reset/', // POST {email}
  logout: '/api/v1/auth/logout/', // POST {refresh}
  me: '/api/v1/auth/me/', // GET / PATCH {display_name}
  emailSendOtp: '/api/v1/auth/email/send-otp/', // POST (needs token)
  emailVerifyOtp: '/api/v1/auth/email/verify-otp/', // POST {otp}
  changePassword: '/api/v1/auth/change-password/', // POST {current_password, new_password, confirm_password}

  requirements: '/requirements/', // GET list, POST create
  staffList: '/staff/', // GET ?role=&city=&date=
  bookings: '/bookings/', // GET list, POST create
  bookingDetail: (id) => `/bookings/${id}/`,
  bookingPay: (id) => `/bookings/${id}/pay/`, // POST -> payment order (Razorpay etc.)
  // Contact sharing + booth number (FRD). Paths are a guess until the backend publishes them.
  bookingStaffBooth: (id, staffId) => `/bookings/${id}/staff/${staffId}/booth/`, // PUT {booth_number}
  bookingStaffContact: (id, staffId) => `/bookings/${id}/staff/${staffId}/contact/`, // POST -> {name, email, phone}

  jobs: '/jobs/', // GET (staff) available assignments
  jobApply: (id) => `/jobs/${id}/confirm/`, // POST
  myAssignments: '/assignments/', // GET (staff)
  assignmentDetail: (id) => `/assignments/${id}/`,
  payouts: '/payouts/', // GET (staff)

  agencies: '/api/v1/agencies/', // GET ?search= (guess, to be confirmed)
  myAgency: '/api/v1/me/agency/', // GET, PUT {agency_id} (guess, to be confirmed)

  profilePhoto: '/api/v1/me/profile-picture/', // GET, POST/PUT multipart {profile_picture}, DELETE
  payoutMethod: '/api/v1/me/payout/', // GET, PUT {account_holder_name, bank_name?, account_number, ifsc}
  identityStart: '/api/v1/me/kyc/verification/', // GET status, POST {name} (Digio KYC)
  introVideo: '/api/v1/me/video-intro/', // GET, POST/PUT multipart {video}, DELETE
  diaryPhotos: '/api/v1/me/job-diary/', // GET, POST multipart {image, description?}
  diaryPhoto: (id) => `/api/v1/me/job-diary/${id}/`, // PATCH, DELETE
  aboutMe: '/api/v1/me/about-me/', // GET, PUT {short_bio, links}
  availability: '/api/v1/me/availability/', // GET, PATCH {accepting_new_orders, excluded_dates, weekly_exclusions, ranges}
  myRoles: '/api/v1/me/service-roles/', // GET, PUT {service_roles: [codes]}
  myLocations: '/api/v1/me/work-locations/', // GET, PUT {work_locations: [codes]}
  rolesCatalog: '/api/v1/service-roles/', // public: categories with roles
  locationsCatalog: '/api/v1/work-locations/', // public: [{code, name}]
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
