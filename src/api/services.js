// All API calls go through here. Screens never touch axios directly.
// USE_MOCK_ACCOUNT covers login / register / profile account fields, USE_MOCK covers the rest (see config.js).
import api, { unwrap, saveTokens } from './client';
import { API_BASE_URL, API_WEEK_STARTS_ON, ENDPOINTS, USE_MOCK, USE_MOCK_ACCOUNT, USE_MOCK_AGENCY } from '../config';
import { KEYS, getItem, setItem } from './storage';
import { slimUser } from '../utils/profile';
import { parseISODate, toISODate } from '../utils/format';
import { BOOTH_ERROR, BOOTH_RE, contactState } from '../utils/contact';
import {
  wait,
  nextId,
  mockStaff,
  mockBookings,
  mockEvents,
  mockShortlist,
  mockNotifications,
  mockJobs,
  mockAssignments,
  mockPayouts,
} from './mock';

// Media URLs from the API: make relative ones absolute, and use https for our own host
export function absUrl(u) {
  if (!u) return '';
  if (u.startsWith('/')) return `${API_BASE_URL}${u}`;
  const host = API_BASE_URL.replace(/^https?:\/\//, '');
  return u.startsWith(`http://${host}`) ? u.replace('http://', 'https://') : u;
}

// Languages and event types have no endpoint yet. They are kept on the phone per account
// (under their own key, so they survive logout and login).
const localKey = (id) => `zt_local_${id}`;
export const localProfile = {
  async get(id) {
    try {
      const raw = await getItem(localKey(id));
      return raw ? JSON.parse(raw) : {};
    } catch (e) {
      return {};
    }
  },
  async merge(id, patch) {
    try {
      const cur = await localProfile.get(id);
      await setItem(localKey(id), JSON.stringify({ ...cur, ...patch }));
    } catch (e) {
      // best effort
    }
  },
};

// Full user shape used by the screens. Account fields come from fromApiUser() below;
// the staff profile fields stay local until their endpoints are connected.
export function normalizeUser(u = {}) {
  return {
    id: u.id,
    name: u.name ?? u.full_name ?? u.first_name ?? '',
    role: u.role ?? u.user_type ?? 'hirer', // 'hirer' | 'staff'
    phone: u.phone ?? u.mobile ?? '',
    email: u.email ?? '',
    city: u.city ?? '',
    company: u.company ?? u.company_name ?? '',
    gstin: u.gstin ?? '',
    roles: u.roles ?? u.event_roles ?? [],
    availability: u.availability ?? '',
    aadhaar_verified: u.aadhaar_verified ?? u.is_verified ?? false,

    // Staff profile-setup fields (TODO: match the serializer's field names)
    photo_url: u.photo_url ?? u.photo ?? '',
    zatrium_id: u.zatrium_id ?? u.id, // shown in the profile menu
    intro_video_url: u.intro_video_url ?? '',
    intro_video_status: u.intro_video_status ?? (u.intro_video_url ? 'approved' : 'none'), // none | in_review | approved
    job_diary: u.job_diary ?? [], // [{id, url}] up to 10 photos
    aadhaar_name: u.aadhaar_name ?? '',
    work_locations: u.work_locations ?? [], // ['Delhi NCR', ...]
    event_types: u.event_types ?? [],
    languages: u.languages ?? [], // [{name:'Hindi', level:'Fluent'}]
    bio: u.bio ?? '',
    // Up to 5 URLs: ['https://instagram.com/…', …] (an old {instagram, linkedin, website} object is converted)
    links: Array.isArray(u.links) ? u.links : u.links && typeof u.links === 'object' ? Object.values(u.links).filter(Boolean) : [],
    work_mode: u.work_mode ?? null, // 'open' | 'paused' | null
    weekly_off: u.weekly_off ?? [], // [0..6] (0 = Sunday)
    off_dates: u.off_dates ?? [], // ['2026-12-05', ...]
    email_verified: u.email_verified ?? false,
    identity_status: u.identity_status ?? (u.aadhaar_verified ? 'verified' : 'none'), // none | in_review | verified
    payout_set: u.payout_set ?? false,
    payout_summary: u.payout_summary ?? '',
  };
}

// Fields that come from the account API (/auth/me and the login / register responses).
// Only fields the API really sends are returned, so a refresh never wipes the rest of the profile.
const APP_ROLE = { talent: 'staff', client: 'hirer' };
const API_ROLE = { staff: 'talent', hirer: 'client' };

export function fromApiUser(u = {}) {
  const out = {
    id: u.id,
    email: u.email ?? '',
    phone: u.phone ?? '',
    name: u.display_name || [u.first_name, u.last_name].filter(Boolean).join(' ') || '',
    role: APP_ROLE[u.role] ?? u.role ?? 'hirer',
    email_verified: !!u.is_email_verified,
    zatrium_id: u.id,
  };
  if (u.profile_picture_url) out.photo_url = absUrl(u.profile_picture_url);
  if (u.is_kyc_verified) out.identity_status = 'verified';
  return out;
}

// 10-digit Indian mobile -> +91XXXXXXXXXX (confirm the expected phone format with the backend)
export const toApiPhone = (p) => {
  const d = String(p || '').replace(/\D/g, '');
  return d.length === 10 ? `+91${d}` : String(p || '');
};

const credentialField = (identifier) =>
  String(identifier).includes('@') ? { email: String(identifier).trim() } : { phone: toApiPhone(identifier) };

async function startSession(data) {
  await saveTokens({ access: data.access, refresh: data.refresh });
  const user = normalizeUser(fromApiUser(data.user));
  await setItem(KEYS.user, JSON.stringify(slimUser(user)));
  return user;
}

// AUTH
export const auth = {
  // Step 1: email or phone + password. The server sends an OTP; finish with verifyLoginOtp().
  async login({ identifier, password }) {
    if (USE_MOCK_ACCOUNT) {
      await wait();
      return { identifier, requires_2fa: true };
    }
    const { data } = await api.post(ENDPOINTS.login, { ...credentialField(identifier), password });
    // 2FA switched off on the server: the password step already returns the tokens, so sign in directly
    if (data?.access && data?.user) {
      const user = await startSession(data);
      return { identifier, requires_2fa: false, user };
    }
    return { identifier, requires_2fa: data?.requires_2fa ?? true, expires_at: data?.expires_at };
  },

  // Phone sign in without a password: sends a one-time code to the mobile number
  async sendLoginOtp({ phone }) {
    if (USE_MOCK_ACCOUNT) {
      await wait();
      return {};
    }
    await api.post(ENDPOINTS.loginSendOtp, { phone: toApiPhone(phone) });
    return {};
  },

  // "Forgot password?": the backend emails a reset link
  async requestPasswordReset(email) {
    if (USE_MOCK_ACCOUNT) {
      await wait(300);
      return;
    }
    await api.post(ENDPOINTS.passwordReset, { email });
  },

  // Step 2: the OTP. Returns the signed-in user and stores the access and refresh tokens.
  async verifyLoginOtp({ identifier, otp, role }) {
    if (USE_MOCK_ACCOUNT) {
      await wait();
      const user = normalizeUser({
        id: 1,
        name: role === 'staff' ? 'Rohan Vyas' : 'Rohan Gupta',
        role,
        phone: identifier,
        city: 'Delhi NCR',
        company: role === 'hirer' ? 'Orbit Events Pvt Ltd' : '',
        // Mock staff profile is brand new (only email verified), the setup screen shows 6%
        roles: [],
        email_verified: true,
        identity_status: 'none',
      });
      await saveTokens({ access: 'mock-access', refresh: 'mock-refresh' });
      await setItem(KEYS.user, JSON.stringify(user));
      return user;
    }
    const { data } = await api.post(ENDPOINTS.loginVerifyOtp, { ...credentialField(identifier), otp });
    return startSession(data);
  },

  // Sign up step 1 and 2: verify the mobile number with a code (public endpoints)
  async sendPhoneOtp(phone) {
    if (USE_MOCK_ACCOUNT) {
      await wait(400);
      return;
    }
    await api.post(ENDPOINTS.sendOtp, { phone: toApiPhone(phone) });
  },

  async verifyPhoneOtp(phone, otp) {
    if (USE_MOCK_ACCOUNT) {
      await wait(400);
      return;
    }
    await api.post(ENDPOINTS.verifyOtp, { phone: toApiPhone(phone), otp });
  },

  async register(payload) {
    // payload: { name, phone, email, password, role: 'staff' | 'hirer' }
    if (USE_MOCK_ACCOUNT) {
      await wait();
      const user = normalizeUser({ id: nextId(), ...payload, aadhaar_verified: false, email_verified: !!payload.email });
      await saveTokens({ access: 'mock-access', refresh: 'mock-refresh' });
      await setItem(KEYS.user, JSON.stringify(user));
      return user;
    }
    const [first, ...rest] = payload.name.trim().split(/\s+/);
    const { data } = await api.post(ENDPOINTS.register, {
      email: payload.email,
      phone: toApiPhone(payload.phone),
      password: payload.password,
      role: API_ROLE[payload.role],
      first_name: first,
      last_name: rest.join(' '),
      display_name: payload.name.trim(),
      accepted_terms: true,
    });
    return startSession(data);
  },

  // Email OTP (needed once after sign up; most endpoints need a verified email)
  async sendEmailOtp() {
    if (USE_MOCK_ACCOUNT) {
      await wait(300);
      return {};
    }
    const { data } = await api.post(ENDPOINTS.emailSendOtp);
    return data;
  },

  async verifyEmailOtp(otp) {
    if (USE_MOCK_ACCOUNT) {
      await wait(300);
      return { is_email_verified: true };
    }
    const { data } = await api.post(ENDPOINTS.emailVerifyOtp, { otp });
    return data;
  },

  async changePassword({ current, next }) {
    if (USE_MOCK_ACCOUNT) {
      await wait(400);
      return;
    }
    await api.post(ENDPOINTS.changePassword, { current_password: current, new_password: next, confirm_password: next });
  },

  // Best effort: the local session is cleared by the caller either way
  async logout() {
    if (USE_MOCK_ACCOUNT) return;
    try {
      const refresh = await getItem(KEYS.refresh);
      if (refresh) await api.post(ENDPOINTS.logout, { refresh });
    } catch (e) {
      // ignore
    }
  },

  // Returns only the account fields; AuthContext merges them into the current user
  async me() {
    if (USE_MOCK_ACCOUNT) return null;
    const { data } = await api.get(ENDPOINTS.me);
    return fromApiUser(data);
  },

  async updateMe(patch) {
    if (USE_MOCK_ACCOUNT) {
      await wait(300);
      return patch;
    }
    // The account API only accepts display_name for now; the other profile fields are not connected yet
    if (patch.name === undefined) return patch;
    const { data } = await api.patch(ENDPOINTS.me, { display_name: patch.name });
    return fromApiUser(data);
  },
};

// KYC status from the backend -> the status the screens use
const kycStatus = (st) =>
  st === 'VERIFIED' ? 'verified' : st === 'INITIATED' || st === 'IN_PROGRESS' ? 'in_review' : st === 'EXPIRED' ? 'expired' : 'none';

// Weekdays: the app uses JS numbers (0 = Sunday). The backend order is set in config (API_WEEK_STARTS_ON).
const toApiDay = (d) => (API_WEEK_STARTS_ON === 'monday' ? (d + 6) % 7 : d);
const fromApiDay = (d) => (API_WEEK_STARTS_ON === 'monday' ? (d + 1) % 7 : d);

const pad = (n) => String(n).padStart(2, '0');
const isoOf = (dt) => `${dt.getFullYear()}-${pad(dt.getMonth() + 1)}-${pad(dt.getDate())}`;
// Closed ranges from the backend -> single dates (the calendar works with dates)
function expandRanges(ranges = []) {
  const out = [];
  ranges.forEach((r) => {
    const [sy, sm, sd] = String(r.start).split('-').map(Number);
    const [ey, em, ed] = String(r.end).split('-').map(Number);
    const end = new Date(ey, em - 1, ed);
    for (let d = new Date(sy, sm - 1, sd), n = 0; d <= end && n < 400; d.setDate(d.getDate() + 1), n += 1) out.push(isoOf(d));
  });
  return out;
}

const cap = (t) => (t ? String(t).charAt(0).toUpperCase() + String(t).slice(1) : '');
const norm = (t) => String(t || '').toLowerCase().replace(/[^a-z0-9]/g, '');
let catalogCache = null;

// Role and city lists come from the backend; screens show names, the backend saves codes
export const catalog = {
  async load() {
    if (catalogCache) return catalogCache;
    const [roles, locs] = await Promise.all([api.get(ENDPOINTS.rolesCatalog), api.get(ENDPOINTS.locationsCatalog)]);
    const categories = (Array.isArray(roles.data) ? roles.data : []).map((c) => ({
      title: c.name,
      text: c.description || '',
      roles: (c.roles || []).map((r) => r.name),
      _codes: (c.roles || []).map((r) => r.code),
    }));
    const roleCodes = {};
    (Array.isArray(roles.data) ? roles.data : []).forEach((c) => (c.roles || []).forEach((r) => (roleCodes[norm(r.name)] = r.code)));
    const cities = Array.isArray(locs.data) ? locs.data : [];
    const cityCodes = {};
    cities.forEach((c) => (cityCodes[norm(c.name)] = c.code));
    // languages: public list; if it fails the screens fall back to the list in config.js
    let languages = [];
    try {
      const l = await api.get(ENDPOINTS.languagesCatalog);
      const arr = Array.isArray(l.data) ? l.data : l.data?.results || l.data?.languages || [];
      languages = arr.filter((x) => x && x.code && x.name).map((x) => ({ code: x.code, name: x.name }));
    } catch (e) {}
    const languageCodes = {};
    languages.forEach((x) => (languageCodes[norm(x.name)] = x.code));
    catalogCache = { roleCategories: categories, workCities: cities.map((c) => c.name), roleCodes, cityCodes, languages, languageCodes };
    return catalogCache;
  },
};

// Staff profile: everything the profile-setup screens read and save
export const profile = {
  // Loads every section in parallel. A section that fails or does not exist yet is skipped.
  async load() {
    if (USE_MOCK_ACCOUNT) return null;
    const get = (url) =>
      api
        .get(url)
        .then((r) => r.data)
        .catch(() => null);
    const [me, about, avail, diary, kyc, payout, roles, video, locs, langs] = await Promise.all([
      get(ENDPOINTS.me),
      get(ENDPOINTS.aboutMe),
      get(ENDPOINTS.availability),
      get(ENDPOINTS.diaryPhotos),
      get(ENDPOINTS.identityStart),
      get(ENDPOINTS.payoutMethod),
      get(ENDPOINTS.myRoles),
      get(ENDPOINTS.introVideo),
      get(ENDPOINTS.myLocations),
      get(ENDPOINTS.myLanguages),
    ]);
    const out = {};
    if (me) {
      Object.assign(out, fromApiUser(me));
      Object.assign(out, await localProfile.get(me.id));
    }
    if (about) {
      out.bio = about.short_bio ?? '';
      out.links = about.links ?? [];
    }
    if (avail) {
      out.work_mode = avail.accepting_new_orders === false ? 'paused' : 'open';
      out.weekly_off = (avail.weekly_exclusions || []).map(fromApiDay);
      out.off_dates = [...new Set([...(avail.excluded_dates || []), ...expandRanges(avail.ranges)])].sort();
    }
    if (diary) out.job_diary = (diary.photos || []).map((p) => ({ id: p.id, url: absUrl(p.url), description: p.description }));
    if (me?.is_kyc_verified) out.identity_status = 'verified';
    else if (kyc) out.identity_status = kycStatus(kyc.status);
    out.payout_set = !!payout;
    out.payout_summary = payout ? `Bank · ${payout.account_number_masked ?? ''}`.trim() : '';
    if (roles) out.roles = (roles.service_roles || []).map((r) => r.name);
    if (video) {
      // the backend has no review status: a stored video counts as uploaded
      out.intro_video_status = video.url || video.original_name ? 'approved' : 'none';
      out.intro_video_max_bytes = video.max_size_bytes;
    }
    if (langs && Array.isArray(langs.languages)) {
      out.languages = langs.languages.map((l) => ({
        code: l.code,
        name: l.name,
        level: cap(l.level),
        use_cases: l.use_cases || [],
        pair_with_codes: l.pair_with_codes || [],
      }));
    }
    if (locs) out.work_locations = (locs.work_locations || []).map((l) => l.name);
    return out;
  },

  // Saves what changed to the right endpoint. Languages and event types have no endpoint yet, so they stay on the phone.
  async save(patch, userId) {
    // Event types have no endpoint yet, so they stay on the phone. Languages go to the API (below).
    if (patch.event_types !== undefined) await localProfile.merge(userId, { event_types: patch.event_types });
    if (USE_MOCK_ACCOUNT && patch.languages !== undefined) await localProfile.merge(userId, { languages: patch.languages });
    if (USE_MOCK_ACCOUNT) {
      await wait(300);
      return;
    }
    if (patch.name !== undefined) await api.patch(ENDPOINTS.me, { display_name: patch.name });
    if (patch.bio !== undefined || patch.links !== undefined) {
      await api.put(ENDPOINTS.aboutMe, { short_bio: patch.bio ?? '', links: patch.links ?? [] });
    }
    if (patch.roles !== undefined) {
      const { roleCodes } = await catalog.load();
      const codes = patch.roles.map((n) => roleCodes[norm(n)]).filter(Boolean);
      await api.put(ENDPOINTS.myRoles, { service_roles: codes });
    }
    if (patch.languages !== undefined) {
      const { languageCodes } = await catalog.load();
      // PUT replaces the whole list, so send every language the staff member keeps
      const list = patch.languages
        .map((l) => ({
          code: l.code || languageCodes[norm(l.name)],
          level: String(l.level || '').toLowerCase(),
          use_cases: l.use_cases || [],
          pair_with_codes: l.pair_with_codes || [],
        }))
        .filter((l) => l.code && l.level);
      await api.put(ENDPOINTS.myLanguages, { languages: list });
    }
    if (patch.work_locations !== undefined) {
      const { cityCodes } = await catalog.load();
      const codes = patch.work_locations.map((n) => cityCodes[norm(n)]).filter(Boolean);
      await api.put(ENDPOINTS.myLocations, { work_locations: codes });
    }
    const avail = {};
    if (patch.work_mode !== undefined) avail.accepting_new_orders = patch.work_mode === 'open';
    if (patch.weekly_off !== undefined) avail.weekly_exclusions = patch.weekly_off.map(toApiDay);
    if (patch.off_dates !== undefined) {
      avail.excluded_dates = patch.off_dates;
      avail.ranges = [];
    }
    if (Object.keys(avail).length) await api.patch(ENDPOINTS.availability, avail);
  },
};

// HIRER (real API, see hirerApi.js)
export { hirer } from './hirerApi';

// AGENCY PARTNER (FRD v1.2, section 4): staff enter the agency code, check the agency name, confirm once.
// The link is permanent for the staff member; only an admin can correct it.
const MOCK_AGENCIES = [
  { id: 1, name: 'ABC Manpower Services', code: 'AGT2026X01', active: true },
  { id: 2, name: 'Eventify India', code: 'EVT2201', active: true },
  { id: 3, name: 'Brand Wave Agency', code: 'BWV3310', active: true },
  { id: 4, name: 'Old Stage Agency', code: 'OLD0001', active: false },
];
export const agency = {
  // Checks a code. Returns {id, name, code}. Wrong codes and inactive agencies do NOT use up the one-time link.
  async validate(code) {
    const c = String(code || '').trim().toUpperCase();
    if (!/^[A-Z0-9]{4,20}$/.test(c)) throw new Error('Enter a valid agency code.');
    if (USE_MOCK_AGENCY) {
      await wait(400);
      const a = MOCK_AGENCIES.find((x) => x.code === c);
      if (!a || !a.active) throw new Error('This agency code is not valid or not active.');
      return { id: a.id, name: a.name, code: a.code };
    }
    const { data } = await api.get(ENDPOINTS.agencyValidate, { params: { agency_code: c } });
    return { id: data.agency_id, name: data.agency_name, code: data.agency_code || c };
  },

  // Current link of this staff member, or null. Demo mode: kept on the phone.
  async current(userId) {
    if (USE_MOCK_AGENCY) return (await localProfile.get(userId))?.agency || null;
    const { data } = await api.get(ENDPOINTS.myAgency);
    if (!data || !data.agency) return null;
    return { id: data.agency.agency_id, name: data.agency.agency_name, code: data.agency.agency_code, confirmed_at: data.created_at };
  },

  // Confirms the link (permanent). In demo mode it is kept on the phone.
  async link(userId, a) {
    if (USE_MOCK_AGENCY) {
      await wait(500);
      const linked = { ...a, confirmed_at: new Date().toISOString() };
      await localProfile.merge(userId, { agency: linked });
      return linked;
    }
    const { data } = await api.post(ENDPOINTS.myAgency, { agency_code: a.code });
    const ag = data?.agency || {};
    return { id: ag.agency_id ?? a.id, name: ag.agency_name ?? a.name, code: ag.agency_code ?? a.code, confirmed_at: data?.created_at };
  },
};

// STAFF
export const staff = {
  async getJobs() {
    if (USE_MOCK) {
      await wait();
      return mockJobs.filter((j) => j.status === 'open');
    }
    const { data } = await api.get(ENDPOINTS.jobs);
    return unwrap(data);
  },

  async confirmJob(id) {
    if (USE_MOCK) {
      await wait(600);
      const job = mockJobs.find((j) => j.id === id);
      if (job) {
        job.status = 'taken';
        mockAssignments.unshift({
          id: nextId(),
          event_name: job.event_name,
          venue: job.venue,
          city: job.city,
          date: job.date,
          role: job.role,
          pay: job.pay,
          status: 'confirmed',
          entry_otp: String(1000 + Math.floor(Math.random() * 9000)),
          exit_otp: String(1000 + Math.floor(Math.random() * 9000)),
          checked_in_at: null,
          checked_out_at: null,
        });
      }
      return job;
    }
    const { data } = await api.post(ENDPOINTS.jobApply(id));
    return data;
  },

  async getAssignments() {
    if (USE_MOCK) {
      await wait();
      return [...mockAssignments];
    }
    const { data } = await api.get(ENDPOINTS.myAssignments);
    return unwrap(data);
  },

  async getAssignment(id) {
    if (USE_MOCK) {
      await wait(250);
      return { ...mockAssignments.find((a) => a.id === id) };
    }
    const { data } = await api.get(ENDPOINTS.assignmentDetail(id));
    return data;
  },

  // Demo only: changes the check-in / check-out state in mock mode.
  // In the real app, OTP verification happens on the backend / hirer side.
  async demoAdvance(id) {
    await wait(400);
    const a = mockAssignments.find((x) => x.id === id);
    if (!a) return null;
    if (a.status === 'confirmed') {
      a.status = 'checked_in';
      a.checked_in_at = '9:24 AM';
    } else if (a.status === 'checked_in') {
      a.status = 'completed';
      a.checked_out_at = '6:02 PM';
    }
    return { ...a };
  },

  // Profile photo upload -> returns the photo URL. If the reply has no URL, it is read back from the account.
  async uploadPhoto(uri) {
    if (USE_MOCK_ACCOUNT) {
      await wait(500);
      return uri; // in mock mode we just show the local file
    }
    const send = (method) => {
      const form = new FormData();
      form.append('profile_picture', { uri, name: 'profile.jpg', type: 'image/jpeg' });
      return api({ method, url: ENDPOINTS.profilePhoto, data: form, headers: { 'Content-Type': 'multipart/form-data' }, timeout: 60000 });
    };
    let res;
    try {
      res = await send('post');
    } catch (err) {
      // A photo may already exist: try replacing it. If that fails too, show the first (real) error.
      if (![400, 405, 409].includes(err?.response?.status)) throw err;
      try {
        res = await send('put');
      } catch (e2) {
        throw err;
      }
    }
    let url = absUrl(res.data?.url);
    if (!url) {
      try {
        const me = await api.get(ENDPOINTS.me);
        url = absUrl(me.data?.profile_picture_url);
      } catch (e) {
        // fall back to the local file below
      }
    }
    return url || uri;
  },

  // Bank account only (the backend has no UPI). The full account number is write-only, the reply is masked.
  async savePayout(payload) {
    if (USE_MOCK_ACCOUNT) {
      await wait(500);
      const summary =
        payload.method === 'upi' ? `UPI · ${payload.upi_id}` : `Bank · ••••${String(payload.account_number).slice(-4)}`;
      return { payout_set: true, payout_summary: summary };
    }
    if (payload.method === 'upi') throw new Error('UPI payouts are not available yet. Please use a bank account.');
    const { data } = await api.put(ENDPOINTS.payoutMethod, {
      account_holder_name: payload.account_holder,
      account_number: payload.account_number,
      ifsc: payload.ifsc,
    });
    return { payout_set: true, payout_summary: `Bank · ${data?.account_number_masked ?? ''}`.trim() };
  },

  // Digio KYC (DigiLocker + selfie). The backend creates the request; status comes back as INITIATED, IN_PROGRESS, VERIFIED, ...
  // In mock mode the check just becomes "in progress"; use demoVerifyIdentity() to finish it.
  async startIdentity({ aadhaarName } = {}) {
    if (USE_MOCK_ACCOUNT) {
      await wait(800);
      return { status: 'in_review' };
    }
    const { data } = await api.post(ENDPOINTS.identityStart, { name: aadhaarName });
    // The reply has no web link, only digio_request_id + access_token (to be confirmed with the backend).
    // If a link field is ever added, it is passed on as `url`.
    return { status: kycStatus(data?.status), request: data, url: data?.url || data?.redirect_url || data?.link || null };
  },

  // Current KYC status from the backend (used by the "Refresh status" button)
  async identityStatus() {
    if (USE_MOCK_ACCOUNT) return { status: 'in_review' };
    const [me, kyc] = await Promise.all([
      api.get(ENDPOINTS.me).then((r) => r.data).catch(() => null),
      api.get(ENDPOINTS.identityStart).then((r) => r.data).catch(() => null),
    ]);
    if (me?.is_kyc_verified) return { status: 'verified' };
    return { status: kycStatus(kyc?.status) };
  },

  // Mock mode only (there is no DigiLocker): marks the open identity check as passed.
  async demoVerifyIdentity() {
    await wait(600);
    return { status: 'verified' };
  },

  // Intro video. The Zatrium team reviews it before hirers can see it.
  // exists = the account already has a video (then PUT replaces it, otherwise POST creates it).
  async uploadIntroVideo(uri, { exists = false } = {}) {
    if (USE_MOCK_ACCOUNT) {
      await wait(900);
      return { status: 'in_review' };
    }
    const ext = 'mp4'; // the backend accepts MP4 only
    const type = 'video/mp4';
    const send = (method) => {
      const form = new FormData();
      form.append('video', { uri, name: `intro.${ext}`, type });
      return api({
        method,
        url: ENDPOINTS.introVideo,
        data: form,
        headers: { 'Content-Type': 'multipart/form-data' },
        timeout: 240000,
        maxBodyLength: Infinity,
        maxContentLength: Infinity,
      });
    };
    const first = exists ? 'put' : 'post';
    let res;
    try {
      res = await send(first);
    } catch (err) {
      // wrong guess about an existing video: try the other method. If that fails too, show the first (real) error.
      if (![400, 405, 409].includes(err?.response?.status)) throw err;
      try {
        res = await send(first === 'put' ? 'post' : 'put');
      } catch (e2) {
        throw err;
      }
    }
    return { status: 'approved' };
  },

  // Job diary photos. Returns {id, url}.
  async addDiaryPhoto(uri, mimeType = 'image/jpeg') {
    if (USE_MOCK_ACCOUNT) {
      await wait(400);
      return { id: nextId(), url: uri };
    }
    const form = new FormData();
    form.append('image', { uri, name: `diary.${mimeType.split('/')[1] || 'jpg'}`, type: mimeType });
    const { data } = await api.post(ENDPOINTS.diaryPhotos, form, {
      headers: { 'Content-Type': 'multipart/form-data' },
      timeout: 60000,
    });
    return { id: data.id, url: absUrl(data.url) || uri, local: uri };
  },

  async removeDiaryPhoto(id) {
    if (USE_MOCK_ACCOUNT) {
      await wait(200);
      return;
    }
    await api.delete(ENDPOINTS.diaryPhoto(id));
  },

  async getPayouts() {
    if (USE_MOCK) {
      await wait();
      return [...mockPayouts];
    }
    const { data } = await api.get(ENDPOINTS.payouts);
    return unwrap(data);
  },
};
