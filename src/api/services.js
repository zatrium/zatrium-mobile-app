// All API calls go through here. Screens never touch axios directly.
// USE_MOCK = true -> mock data, false -> Django API.
import api, { unwrap, saveTokens } from './client';
import { ENDPOINTS, USE_MOCK } from '../config';
import { KEYS, setItem } from './storage';
import {
  wait,
  nextId,
  mockStaff,
  mockBookings,
  mockJobs,
  mockAssignments,
  mockPayouts,
} from './mock';

// Normalizers: bring Django's different field names into one shape
// TODO: change this mapping to match the backend's real serializer fields.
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

// AUTH
export const auth = {
  async login({ identifier, password, role }) {
    if (USE_MOCK) {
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
    // TODO: SimpleJWT uses a "username" field by default; adjust to the backend
    const { data } = await api.post(ENDPOINTS.login, { identifier, password });
    await saveTokens({ access: data.access ?? data.token, refresh: data.refresh });
    const user = normalizeUser(data.user ?? (await api.get(ENDPOINTS.me)).data);
    await setItem(KEYS.user, JSON.stringify(user));
    return user;
  },

  async register(payload) {
    // payload: { name, phone, email, password, role, city, company? }
    if (USE_MOCK) {
      await wait();
      const user = normalizeUser({ id: nextId(), ...payload, aadhaar_verified: false, email_verified: !!payload.email });
      await saveTokens({ access: 'mock-access', refresh: 'mock-refresh' });
      await setItem(KEYS.user, JSON.stringify(user));
      return user;
    }
    const { data } = await api.post(ENDPOINTS.register, payload);
    await saveTokens({ access: data.access ?? data.token, refresh: data.refresh });
    const user = normalizeUser(data.user ?? (await api.get(ENDPOINTS.me)).data);
    await setItem(KEYS.user, JSON.stringify(user));
    return user;
  },

  async me() {
    if (USE_MOCK) return null;
    const { data } = await api.get(ENDPOINTS.me);
    return normalizeUser(data);
  },

  async updateMe(patch) {
    if (USE_MOCK) {
      await wait(300);
      return patch;
    }
    const { data } = await api.patch(ENDPOINTS.me, patch);
    return normalizeUser(data);
  },
};

// HIRER
export const hirer = {
  // requirement = { event_name, venue, city, date, roles: [{role, count}], notes }
  async createRequirement(requirement) {
    if (USE_MOCK) {
      await wait();
      return { id: nextId(), ...requirement };
    }
    const { data } = await api.post(ENDPOINTS.requirements, requirement);
    return data;
  },

  async getStaff({ roles = [], city, date } = {}) {
    if (USE_MOCK) {
      await wait();
      return mockStaff.filter(
        (s) => (!roles.length || roles.includes(s.role)) && (!city || s.city === city)
      );
    }
    const { data } = await api.get(ENDPOINTS.staffList, {
      params: { role: roles.join(','), city, date },
    });
    return unwrap(data);
  },

  // Create the booking and confirm the upfront payment
  async createBooking({ requirement, staffIds, total }) {
    if (USE_MOCK) {
      await wait(700);
      const staff = mockStaff
        .filter((s) => staffIds.includes(s.id))
        .map((s) => ({ id: s.id, name: s.name, role: s.role, status: 'confirmed' }));
      const booking = {
        id: nextId(),
        event_name: requirement.event_name,
        venue: requirement.venue,
        city: requirement.city,
        date: requirement.date,
        status: 'confirmed',
        payment_status: 'paid',
        total_amount: total,
        invoice_url: 'https://zatrium.in',
        entry_otp: String(1000 + Math.floor(Math.random() * 9000)),
        exit_otp: String(1000 + Math.floor(Math.random() * 9000)),
        staff,
      };
      mockBookings.unshift(booking);
      return booking;
    }
    const { data } = await api.post(ENDPOINTS.bookings, {
      requirement_id: requirement.id,
      staff_ids: staffIds,
    });
    // TODO: Payment, the backend returns a payment order (e.g. Razorpay order_id) here.
    // Take the payment with the Razorpay/PhonePe SDK, then call verify:
    // await api.post(ENDPOINTS.bookingPay(data.id), { ...paymentResponse });
    return data;
  },

  // Pay for an existing (unpaid) booking
  async payBooking(id) {
    if (USE_MOCK) {
      await wait(800);
      const b = mockBookings.find((x) => x.id === id);
      if (b) {
        b.status = 'confirmed';
        b.payment_status = 'paid';
        b.invoice_url = 'https://zatrium.in';
        b.entry_otp = String(1000 + Math.floor(Math.random() * 9000));
        b.exit_otp = String(1000 + Math.floor(Math.random() * 9000));
        b.staff.forEach((s) => (s.status = 'confirmed'));
      }
      return b;
    }
    // TODO: add Razorpay/PhonePe order creation + SDK checkout + verify here
    const { data } = await api.post(ENDPOINTS.bookingPay(id));
    return data;
  },

  async getBookings() {
    if (USE_MOCK) {
      await wait();
      return [...mockBookings];
    }
    const { data } = await api.get(ENDPOINTS.bookings);
    return unwrap(data);
  },

  async getBooking(id) {
    if (USE_MOCK) {
      await wait(300);
      return mockBookings.find((b) => b.id === id);
    }
    const { data } = await api.get(ENDPOINTS.bookingDetail(id));
    return data;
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

  // Profile photo upload -> returns the photo URL
  async uploadPhoto(uri) {
    if (USE_MOCK) {
      await wait(500);
      return uri; // in mock mode we just show the local file
    }
    const form = new FormData();
    form.append('photo', { uri, name: 'profile.jpg', type: 'image/jpeg' });
    const { data } = await api.post(ENDPOINTS.profilePhoto, form, {
      headers: { 'Content-Type': 'multipart/form-data' },
    });
    return data.photo_url ?? data.photo ?? uri;
  },

  // Payout method (UPI or bank). The full account number is never stored in the app, only a masked summary.
  async savePayout(payload) {
    const summary =
      payload.method === 'upi'
        ? `UPI · ${payload.upi_id}`
        : `Bank · ••••${String(payload.account_number).slice(-4)}`;
    if (USE_MOCK) {
      await wait(500);
      return { payout_set: true, payout_summary: summary };
    }
    const { data } = await api.post(ENDPOINTS.payoutMethod, payload);
    return { payout_set: true, payout_summary: data?.summary ?? summary };
  },

  // DigiLocker + live selfie. In real mode the backend returns a URL that opens in the browser.
  // In mock mode the check just becomes "in progress"; use demoVerifyIdentity() to finish it.
  async startIdentity({ aadhaarName } = {}) {
    if (USE_MOCK) {
      await wait(800);
      return { status: 'in_review' };
    }
    const { data } = await api.post(ENDPOINTS.identityStart, { aadhaar_name: aadhaarName });
    return { status: data.status ?? 'in_review', url: data.url };
  },

  // Mock mode only (there is no DigiLocker): marks the open identity check as passed.
  async demoVerifyIdentity() {
    await wait(600);
    return { status: 'verified' };
  },

  // Intro video (15–40 s). The Zatrium team reviews it before hirers can see it.
  async uploadIntroVideo(uri) {
    if (USE_MOCK) {
      await wait(900);
      return { status: 'in_review' };
    }
    const form = new FormData();
    form.append('video', { uri, name: 'intro.mp4', type: 'video/mp4' });
    const { data } = await api.post(ENDPOINTS.introVideo, form, {
      headers: { 'Content-Type': 'multipart/form-data' },
      timeout: 120000,
    });
    return { status: data?.status ?? 'in_review' };
  },

  // Job diary photos (max 10, 5 MB each). Returns {id, url}.
  async addDiaryPhoto(uri, mimeType = 'image/jpeg') {
    if (USE_MOCK) {
      await wait(400);
      return { id: nextId(), url: uri };
    }
    const form = new FormData();
    form.append('photo', { uri, name: `diary.${mimeType.split('/')[1] || 'jpg'}`, type: mimeType });
    const { data } = await api.post(ENDPOINTS.diaryPhotos, form, {
      headers: { 'Content-Type': 'multipart/form-data' },
    });
    return { id: data.id, url: data.url ?? data.photo ?? uri };
  },

  async removeDiaryPhoto(id) {
    if (USE_MOCK) {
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
