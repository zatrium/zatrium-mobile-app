// Hirer side of the Zatrium API (events, staff search, team draft, quote, booking, payment, notifications, billing).
// Every response is already unwrapped to `data` by api/client.js.
import api, { unwrap } from './client';
import { parseISODate, toISODate } from '../utils/format';

const V1 = '/api/v1';
const num = (v) => (v === null || v === undefined || v === '' ? 0 : Number(v) || 0);

// ---------- events ----------
function dateInTz(iso, tz) {
  if (!iso) return '';
  try {
    const out = new Intl.DateTimeFormat('en-CA', { timeZone: tz || 'Asia/Kolkata', year: 'numeric', month: '2-digit', day: '2-digit' }).format(new Date(iso));
    if (/^\d{4}-\d{2}-\d{2}$/.test(out)) return out;
  } catch (e) {
    // fall through
  }
  return String(iso).slice(0, 10);
}

export function normalizeEvent(e = {}) {
  const start = dateInTz(e.start_datetime, e.timezone);
  const end = dateInTz(e.end_datetime, e.timezone) || start;
  const days = start && end ? Math.max(1, Math.round((parseISODate(end) - parseISODate(start)) / 86400000) + 1) : 1;
  return {
    id: e.id,
    name: e.event_name || '',
    location: e.event_location || '',
    address: e.address || '',
    organizer: e.organizer || '',
    verification_url: e.verification_url || '',
    timezone: e.timezone || 'Asia/Kolkata',
    start_date: start,
    end_date: end,
    days,
  };
}

// All the days of an event as 'YYYY-MM-DD' (at most 31)
export function eventDates(ev) {
  if (!ev?.start_date) return [];
  const out = [];
  const d = parseISODate(ev.start_date);
  for (let i = 0; i < Math.min(ev.days || 1, 31); i++) {
    out.push(toISODate(new Date(d.getFullYear(), d.getMonth(), d.getDate() + i)));
  }
  return out;
}

// ---------- people ----------
const person = (p = {}) => ({ slug: p.profile_slug, name: p.name || '', photo: p.profile_picture_url || null });
const role = (r = {}) => ({ code: r.code, name: r.name || r.code, category: r.category || '' });
const slot = (s = {}) => ({ date: s.date, end_date: s.end_date || s.date, start_time: String(s.start_time || '').slice(0, 5), end_time: String(s.end_time || '').slice(0, 5), status: s.status });

// ---------- team draft ----------
function normalizeTeam(d) {
  if (!d) return null;
  return {
    event: normalizeEvent(d.event),
    revision: d.revision,
    is_complete: !!d.is_complete,
    items: (d.items || []).map((i) => ({
      ...person(i.talent),
      role: role(i.role),
      slots: (i.slots || []).map(slot),
      is_complete: !!i.is_complete,
      warnings: i.warnings || [],
    })),
  };
}

// ---------- bookings ----------
function normalizeSummary(b = {}) {
  return {
    ref: b.reference,
    status: b.status,
    event: normalizeEvent(b.event),
    hold_expires_at: b.hold_expires_at,
    currency: b.currency || 'INR',
    total: num(b.total),
    created_at: b.created_at,
  };
}

function normalizeBooking(b = {}) {
  const p = b.price || {};
  return {
    ...normalizeSummary({ ...b, total: p.total ?? b.total, currency: p.currency }),
    confirmed_at: b.confirmed_at,
    price: {
      currency: p.currency || 'INR',
      staff_charges: num(p.staff_booking_charges ?? p.subtotal),
      discount: num(p.discount),
      convenience_fee: num(p.convenience_fee ?? p.platform_fee),
      tax_percent: num(p.tax_percent),
      tax_amount: num(p.tax_amount),
      total: num(p.total),
    },
    items: (b.items || []).map((i) => ({
      ref: i.reference,
      status: i.status,
      actions: i.available_actions || [],
      is_current: i.is_current_attempt !== false,
      response_due_at: i.response_due_at,
      ...person(i.talent),
      role: role(i.role),
      unit: i.pricing_unit,
      unit_price: num(i.unit_price),
      quantity: i.quantity,
      amount: num(i.amount),
      slots: (i.slots || []).map(slot),
    })),
    payment: b.payment ? { status: b.payment.status, ref: b.payment.attempt_reference, refund_reason: b.payment.refund_reason, refunded_at: b.payment.refunded_at } : null,
  };
}

const checkout = (d = {}) => ({ booking: normalizeBooking(d.booking), payment: d.payment });

// ---------- notifications (response shape is not in the API document, so this reads it defensively) ----------
const notice = (n = {}) => ({
  id: n.id ?? n.uuid ?? n.notification_id,
  title: n.title ?? n.subject ?? n.type ?? 'Notification',
  text: n.message ?? n.body ?? n.text ?? n.description ?? '',
  read: n.is_read ?? n.read ?? !!n.read_at,
  created_at: n.created_at ?? n.timestamp,
  booking_ref: n.booking_reference ?? n.data?.booking_reference ?? n.payload?.booking_reference ?? n.metadata?.booking_reference ?? null,
});

let rolesCache = null;

export const hirer = {
  // ---- events ----
  async getEvents(search) {
    const { data } = await api.get(`${V1}/events/`, { params: search ? { search } : undefined });
    return unwrap(data).map(normalizeEvent);
  },

  // Hirers cannot create events: they ask, and Zatrium approves
  async requestEvent({ name, location, address, organizer, url, startDate, endDate }) {
    const body = {
      event_name: name,
      event_location: location,
      start_datetime: `${startDate}T09:00:00+05:30`,
      end_datetime: `${endDate || startDate}T18:00:00+05:30`,
      timezone: 'Asia/Kolkata',
    };
    if (address) body.address = address;
    if (organizer) body.organizer = organizer;
    if (url) body.verification_url = url;
    const { data } = await api.post(`${V1}/events/requests/`, body);
    return data;
  },

  // ---- roles ----
  async getRoles() {
    if (rolesCache) return rolesCache;
    const { data } = await api.get(`${V1}/service-roles/`, { params: { flat: true } });
    rolesCache = unwrap(data).map((r) => ({ code: r.code, name: r.name }));
    return rolesCache;
  },

  // ---- staff ----
  async searchStaff({ eventId, role: roleCode, page = 1 }) {
    const { data } = await api.get(`${V1}/talents/search/`, { params: { event: eventId, role: roleCode, page, page_size: 20 } });
    const results = (data?.results || []).map((t) => ({
      id: t.id,
      slug: t.profile_slug,
      name: t.name,
      photo: t.profile_picture_url || null,
      roles: (t.roles || []).map((r) => ({ ...role(r), certified: !!r.certified })),
      locations: (t.work_locations || []).map((l) => l.name),
    }));
    return { results, count: data?.count ?? results.length, hasMore: page * (data?.page_size || 20) < (data?.count ?? 0) };
  },

  async getStaffProfile(slug) {
    const { data: t } = await api.get(`${V1}/talents/${encodeURIComponent(slug)}/profile/`);
    return {
      slug,
      id: t.id,
      name: t.name,
      photo: t.photo || null,
      verified: !!t.verified,
      member_since: t.member_since,
      roles: (t.roles || []).map(role),
      locations: (t.work_locations || []).map((l) => l.name),
      bio: t.short_bio || '',
      links: t.links || [],
      languages: (t.languages || []).map((l) => ({ name: l.name, level: l.level })),
      rating: t.rating ?? null,
      success_rate: t.job_success_rate ?? null,
      total_jobs: t.total_jobs ?? null,
      testimonials: Array.isArray(t.testimonials) ? t.testimonials : [],
    };
  },

  // ---- team draft for one event ----
  async getTeam(eventId) {
    const { data } = await api.get(`${V1}/me/event-teams/${eventId}/`);
    return normalizeTeam(data);
  },

  async getTeams() {
    const { data } = await api.get(`${V1}/me/event-teams/`, { params: { status: 'active', page_size: 50 } });
    return unwrap(data).map((t) => ({ event: normalizeEvent(t.event), revision: t.revision, count: t.item_count, incomplete: t.incomplete_item_count }));
  },

  async addToTeam({ eventId, slug, roleCode, slots, revision }) {
    const body = { talent: slug, role: roleCode, slots };
    if (revision) body.expected_revision = revision;
    const { data } = await api.post(`${V1}/me/event-teams/${eventId}/items/`, body);
    return normalizeTeam(data);
  },

  async removeFromTeam({ eventId, slug, roleCode, revision }) {
    const { data } = await api.delete(`${V1}/me/event-teams/${eventId}/items/${encodeURIComponent(slug)}/${encodeURIComponent(roleCode)}/`, {
      params: revision ? { expected_revision: revision } : undefined,
    });
    return normalizeTeam(data);
  },

  async clearTeam({ eventId, revision }) {
    await api.delete(`${V1}/me/event-teams/${eventId}/`, { params: revision ? { expected_revision: revision } : undefined });
  },

  // ---- price and checkout ----
  async getQuote({ eventId, revision }) {
    const { data: q } = await api.post(`${V1}/me/bookings/quote/`, { event: eventId, expected_revision: revision });
    return {
      revision: q.revision,
      currency: q.currency || 'INR',
      lines: (q.lines || []).map((l) => ({ talent: l.talent, role: l.role, unit_price: num(l.unit_price), quantity: l.quantity, amount: num(l.amount) })),
      staff_charges: num(q.staff_booking_charges),
      discount: num(q.discount),
      convenience_fee: num(q.convenience_fee),
      tax_percent: num(q.tax_percent),
      tax_amount: num(q.tax_amount),
      total: num(q.total),
      token: q.quote_token,
    };
  },

  async createBooking({ eventId, revision, quoteToken }) {
    const body = { event: eventId, expected_revision: revision };
    if (quoteToken) body.quote_token = quoteToken;
    const { data } = await api.post(`${V1}/me/bookings/`, body);
    return checkout(data);
  },

  // Opens (or reuses) the payment order of a booking that is still on hold
  async startPayment(ref) {
    const { data } = await api.post(`${V1}/me/bookings/${ref}/payments/`);
    return checkout(data);
  },

  async verifyPayment(ref, { razorpay_order_id, razorpay_payment_id, razorpay_signature }) {
    const res = await api.post(`${V1}/me/bookings/${ref}/payments/verify/`, { razorpay_order_id, razorpay_payment_id, razorpay_signature });
    return { booking: normalizeBooking(res.data), pending: res.status === 202 };
  },

  // ---- bookings ----
  async getBookings({ status, page = 1, pageSize = 50 } = {}) {
    const params = { page, page_size: pageSize };
    if (status) params.status = status;
    const { data } = await api.get(`${V1}/me/bookings/`, { params });
    return { results: (data?.results || []).map(normalizeSummary), count: data?.count ?? 0 };
  },

  async getBooking(ref) {
    const { data } = await api.get(`${V1}/me/bookings/${ref}/`);
    return normalizeBooking(data);
  },

  async cancelBooking(ref) {
    const { data } = await api.post(`${V1}/me/bookings/${ref}/cancel/`);
    return normalizeBooking(data);
  },

  async withdrawItem(ref, itemRef) {
    const { data } = await api.post(`${V1}/me/bookings/${ref}/items/${itemRef}/withdraw/`);
    return normalizeBooking(data);
  },

  // action: 'replace' | 'fill'
  async replaceItem(ref, itemRef, slug, action = 'replace') {
    const { data } = await api.post(`${V1}/me/bookings/${ref}/items/${itemRef}/${action}/`, { profile_slug: slug });
    return normalizeBooking(data);
  },

  // ---- notifications ----
  async getNotifications() {
    const { data } = await api.get(`${V1}/me/notifications/`);
    const list = Array.isArray(data) ? data : data?.results ?? data?.notifications ?? [];
    return list.map(notice);
  },

  async getUnreadCount() {
    try {
      const { data } = await api.get(`${V1}/me/notifications/unread-count/`);
      if (typeof data === 'number') return data;
      return num(data?.count ?? data?.unread_count ?? data?.unread);
    } catch (e) {
      return 0;
    }
  },

  async markNotificationRead(id) {
    await api.post(`${V1}/me/notifications/${id}/read/`);
  },

  async markNotificationsRead() {
    await api.post(`${V1}/me/notifications/read-all/`);
  },

  // ---- account ----
  async getBilling() {
    try {
      const { data } = await api.get(`${V1}/me/billing/`);
      return data;
    } catch (e) {
      if (e?.response?.status === 404) return null;
      throw e;
    }
  },

  async saveBilling(form, exists) {
    const body = { ...form };
    Object.keys(body).forEach((k) => typeof body[k] === 'string' && (body[k] = body[k].trim()));
    const { data } = exists ? await api.patch(`${V1}/me/billing/`, body) : await api.post(`${V1}/me/billing/`, body);
    return data;
  },

  async getKyc() {
    try {
      const { data } = await api.get(`${V1}/me/kyc/verification/`);
      return data;
    } catch (e) {
      if (e?.response?.status === 404) return null;
      throw e;
    }
  },

  async saveDisplayName(name) {
    const { data } = await api.patch(`${V1}/auth/me/`, { display_name: name });
    return data;
  },

  async changePassword({ current, next, confirm }) {
    await api.post(`${V1}/auth/change-password/`, { current_password: current, new_password: next, confirm_password: confirm });
  },
};
