# Zatrium — React Native (Expo) app

Mobile app for the Zatrium event-staffing marketplace (zatrium.in). There are two roles:
**Hirer** (books event staff) and **Staff** (finds and does event work).
Right now the app runs on **mock data**; once the Django API is ready, one switch connects it to the real backend.

## Run it

```bash
npm install
npx expo install --fix
npx expo install expo-image-picker     # photo / video / job-diary pictures
npx expo install expo-clipboard        # "Copy" button for the Zatrium ID in the profile menu
npx expo start -c
```

Scan the QR code with the **Expo Go** app (it must support the project's SDK version; this project is on SDK 58).

In mock mode any phone/email + a password of 6+ characters signs you in.
On the Welcome screen choose **Hire Staff** or **Join as Staff** to see that role's flow.

## App flow

### 1. Entry (not signed in)
`Welcome` → **Hire Staff** / **Join as Staff** → `Signup` (name, mobile, email, city, password; hirers also give company) → signed in.
Existing users: `Welcome` → **Sign in** → `Login` (pick role: Hirer / Event staff).
The app restores the saved session on launch, so returning users skip these screens.

### 2. Hirer flow (tabs: Home · Bookings · Profile)
1. **Home** — hero button, quick role tiles (booth hostess, registration desk, …) and upcoming bookings.
2. **New requirement** — event name, venue, city, date, roles and head-count per role, notes.
3. **Select staff** — verified staff matching the roles/city/date, each with rating, events done and day-rate. Pick staff; the footer shows the running total.
4. **Pay & confirm** — upfront payment locks the booking (mock now; payment gateway is a TODO).
5. **Booking detail** — status, entry OTP and exit OTP for event day, staff list with check-in status, GST invoice link.
6. **Bookings** tab — all / upcoming / completed. An unpaid booking can be paid from its detail screen.
7. **Profile** — name, city, company, GSTIN, logout.

### 3. Staff flow (tabs: Jobs · My work · Payouts · Profile)
1. **Profile setup (landing screen after login while the profile is below 100%)**
   - Profile card: photo, name, a warning badge until identity is verified, **% ready** bar, and a summary of work locations, roles, languages and bio.
   - Section cards, each with a status pill (Done / Not started / Optional / Recommended for more bookings):
     - **Identity** — DigiLocker + live selfie
     - **Email & payout** — email verification, UPI or bank account
     - **Media gallery** — profile photo, introduction video, job diary
     - **More about me** — short bio and social links
     - **What you do** — roles & event types, preferred cities
     - **Languages** — languages with proficiency level
     - **Availability** — work mode (open / paused) and an availability calendar (weekly off + specific dates)
   - Pull down to refresh. The top-right avatar opens a dropdown: name, Zatrium ID + Copy, Profile, Change password (only a "coming soon" alert, screen not designed yet), Log out.
   - **Identity screen** — "Name as on Aadhaar" → **Continue KYC** (status becomes *In progress*; hub shows "Identity check is in progress"). In mock mode a "Demo: complete verification" button finishes it.
   - **Payout screen** — UPI / Bank account toggle. Everything stays locked until identity is verified; the notice links back to the Identity screen. Needs the consent tick before **Save payout**.
   - **Profile photo** — gallery or camera, preview, **Use photo**.
   - **Introduction video** — record 15–40 s with the camera, consent tick, **Save video and submit for review.** Counts toward the profile % only after the team approves it.
   - **Job diary** — up to 10 photos (JPG/PNG/WebP, max 5 MB each), remove with the ✕.
   - **Work mode** — one switch (on = hirers can send new requests; confirmed bookings are never affected).
   - **Availability calendar** — month grid with ISO week numbers. Tap a day to close it, a week number to close that week, a weekday name to close it every week. Past days are locked. "Reset the calendar" / "Restore previous rules" and a rules list below.
2. **Find work** — open assignments (event, role, date, venue, pay) → **Confirm assignment**.
3. **My work** — upcoming / completed assignments → **Assignment detail** shows the entry OTP (share on arrival) and exit OTP (share at check-out).
4. **Payouts** — received vs upcoming totals and history. A payout is released after check-out with the exit OTP.

### 4. Event-day lifecycle
Hirer books and pays → staff confirm → on arrival staff share the **entry OTP** (checked in) → after the event staff share the **exit OTP** (checked out) → payout is released to the staff member.
In mock mode the assignment screen has a "Demo: mark checked-in / checked-out" button to walk through this; it disappears when `USE_MOCK = false`.

## Connect the Django API

The backend is delivered in parts, so `src/config.js` has two switches:

- `USE_MOCK_ACCOUNT` (now `false`): login, register, tokens, email OTP, `/auth/me` use the real dev server.
- `USE_MOCK` (still `true`): jobs, bookings, payouts and the staff profile saves use mock data until their endpoints exist.

Dev server: `https://zatrium.fullstackconsultants.in` (paths already include `/api/v1`). API docs: `/api/docs/`, schema: `/api/schema/`.

Responses are `{code, msg, data}`; `src/api/client.js` unwraps `data` and turns errors into one readable line.

**Sign in:** email or phone + password, then a one-time code (`/auth/login/` then `/auth/login/verify-otp/`).
**Sign up:** `/auth/register/` (role `talent` for staff, `client` for hirer), then the email OTP screen (`/auth/email/send-otp/`, `/auth/email/verify-otp/`), because most endpoints need a verified email.
**Tokens:** the access token is sent as `Authorization: Bearer`; on a 401 the app calls `/auth/token/refresh/` once and retries.

**Staff profile (real API now):** about-me, availability (work mode + calendar), profile picture, intro video, job diary, bank payout, KYC (Digio), service roles and work locations all load and save through `/api/v1/me/...` (see `profile` and `catalog` in `src/api/services.js`). Role and city lists come from `/api/v1/service-roles/` and `/api/v1/work-locations/`.
Not in the API yet, so they stay on the phone: languages, event types, UPI payout, and Find work / My work / Payouts / hirer booking.
Weekday numbering of `weekly_exclusions` is set by `API_WEEK_STARTS_ON` in `src/config.js`.

The table below is the older assumed list for the screens that are still mock.

### Endpoints the app expects

| Purpose | Method + path (default) | Request / response |
|---|---|---|
| Login | `POST /auth/login/` | `{identifier, password}` → `{access, refresh, user}` |
| Sign up | `POST /auth/register/` | `{name, phone, email, password, city, role, company?}` → `{access, refresh, user}` |
| Token refresh | `POST /auth/token/refresh/` | `{refresh}` → `{access}` |
| Profile | `GET/PATCH /auth/me/` | user object (see profile fields below) |
| Profile photo | `POST /auth/me/photo/` | multipart `{photo}` → `{photo_url}` |
| Payout method | `POST /staff/payout-method/` | `{method:'upi'\|'bank', upi_id \| account_holder, account_number, ifsc}` |
| Identity check | `POST /staff/identity/start/` | `{aadhaar_name}` → `{status}` or `{url}` (DigiLocker redirect) |
| Intro video | `POST /staff/intro-video/` | multipart `{video}` → saved as *in review* |
| Job diary | `GET/POST /staff/job-diary/`, `DELETE /staff/job-diary/<id>/` | multipart `{photo}` → `{id, url}` |
| Create requirement | `POST /requirements/` | `{event_name, venue, city, date, roles:[{role,count}], notes}` |
| Staff list | `GET /staff/?role=&city=&date=` | `[{id,name,role,city,rate_per_day,rating,events_done,verified}]` |
| Create booking | `POST /bookings/` | `{requirement_id, staff_ids}` → booking |
| Bookings | `GET /bookings/`, `GET /bookings/<id>/` | `{id,event_name,venue,city,date,status,payment_status,total_amount,invoice_url,entry_otp,exit_otp,staff:[...]}` |
| Booking payment | `POST /bookings/<id>/pay/` | payment order / confirmation |
| Staff: open jobs | `GET /jobs/` | `[{id,event_name,venue,city,date,role,pay}]` |
| Staff: confirm job | `POST /jobs/<id>/confirm/` | assignment |
| Staff: assignments | `GET /assignments/`, `GET /assignments/<id>/` | `{id,event_name,…,status,entry_otp,exit_otp,checked_in_at,checked_out_at}` |
| Staff: payouts | `GET /payouts/` | `[{id,event_name,date,amount,status,paid_on}]` |

Staff profile fields on `/auth/me/`: `photo_url`, `intro_video_url` (the app treats a set URL as *in review* — send a status such as `intro_video_status: none|in_review|approved` and map it in `normalizeUser`), `job_diary[{id,url}]`, `zatrium_id`, `aadhaar_name`, `work_locations[]`, `event_types[]`, `languages[{name,level}]`, `bio`, `links[]` (up to 5 URLs), `work_mode` (`open`/`paused`), `weekly_off[0-6]`, `off_dates[]`, `email_verified`, `identity_status` (`none`/`in_review`/`verified`), `payout_set`, `payout_summary`.
Ideally the backend also returns a ready-made completion percentage; the app currently computes it locally (`src/utils/profile.js`) with weights we chose ourselves, where email alone = 6/100.

List endpoints may return a plain array or DRF pagination (`{count, results}`). DRF errors (`detail`, field errors) are shown as readable messages.

## Still open / confirm with the client

- **Payment gateway** (Razorpay / PhonePe / other): TODO markers in `createBooking` and `payBooking` in `services.js`.
- **OTP flow**: who shows and who verifies the entry/exit OTP — currently both hirer and staff can see them.
- **Identity verification**: DigiLocker redirect and the live-selfie provider are backend-defined; the app only opens the URL and shows the status.
- **Email verification**: the card shows status only; there is no "resend link" action yet.
- **Introduction video and Job diary**: screens are built; they need the upload endpoints above (paths are assumed).
- **Change password**: screen not designed yet; the menu item shows a "coming soon" alert.
- **Push notifications**: not added yet (FCM / expo-notifications).
- **Invoice**: opens `invoice_url` in the browser; an in-app PDF viewer is not built.

## Folder structure

```
App.js
assets/                  icon, adaptive icon, splash, logo mark
src/
  config.js              USE_MOCK, API_BASE_URL, ENDPOINTS, cities, roles, languages
  theme/                 colors (brand blue #1C3CCD, profile navy #00417E), spacing, fonts
  api/
    client.js            axios, JWT attach + refresh, error messages
    services.js          every API call (mock / real switch)
    mock.js              fake data
    storage.js           secure token storage
  context/AuthContext.js session, login/register/logout, profile updates
  navigation/index.js    Auth stack / Hirer tabs / Staff tabs
  components/            Button, Input, Card, Chip, StatusBadge, ProfileBits, FormScreen, …
  utils/                 format helpers, profile completion, useAsync
  screens/
    auth/                Welcome, Login, Signup
    hirer/               Home, Bookings, NewRequirement, StaffPick, BookingDetail
    staff/               Jobs, MyWork, AssignmentDetail, Payouts, ProfileSetup
    staff/profile/       Identity, Payout, EditAbout, EditRoles, EditLocations,
                         EditLanguages, AddLanguage, EditName, ProfilePhoto, IntroVideo, JobDiary,
                         EditWorkMode, EditAvailability
    ProfileScreen.js     hirer profile
  components/ProfileMenu.js  avatar dropdown (staff)
```

## Build an APK

```bash
npm install -g eas-cli
eas login
eas build -p android --profile preview
```
