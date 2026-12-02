// How complete the profile is, the weights add up to 100.
// (With only the email verified the score is 6/100, app.)
export const WEIGHTS = {
  identity: 25,
  email: 6,
  payout: 12,
  photo: 10,
  video: 8,
  roles: 12,
  locations: 8,
  languages: 7,
  bio: 6,
  workmode: 3,
  calendar: 3,
};

export function completion(user = {}) {
  const done = {
    identity: user.identity_status === 'verified',
    email: !!user.email_verified,
    payout: !!user.payout_set,
    photo: !!user.photo_url,
    video: user.intro_video_status === 'approved', // counts only once the Zatrium team approves it
    diary: (user.job_diary || []).length > 0, // optional, no weight
    roles: (user.roles || []).length > 0,
    locations: (user.work_locations || []).length > 0,
    languages: (user.languages || []).length > 0,
    bio: !!(user.bio && user.bio.trim()),
    workmode: !!user.work_mode,
    calendar: (user.weekly_off || []).length > 0 || (user.off_dates || []).length > 0,
  };
  const score = Object.keys(WEIGHTS).reduce((sum, k) => sum + (done[k] ? WEIGHTS[k] : 0), 0);
  return { score, done };
}

// Don't keep large data in SecureStore (limit ~2KB). Heavy fields are dropped from the cache;
// in real mode they come back from /auth/me/.
export function slimUser(u) {
  const { bio, links, off_dates, weekly_off, languages, event_types, job_diary, ...rest } = u || {};
  return rest;
}
