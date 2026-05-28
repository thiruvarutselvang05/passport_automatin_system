# 🏥 AppointMed — Frontend Client

**Smart Healthcare Appointment Scheduling Platform**
Full-featured React PWA implementing all 210 features across Patient, Provider & Admin portals.

---

## 🚀 Quick Start

```bash
# 1. Install dependencies
npm install

# 2. Copy env template and set your backend URL
cp .env.example .env

# 3. Start dev server
npm start
```

App runs at **http://localhost:3000** — proxies `/api` to **http://localhost:8080**.

---

## 📦 Tech Stack

| Layer | Library |
|-------|---------|
| UI Framework | React 18 + React Router v6 |
| HTTP Client | Axios (JWT interceptors + refresh rotation) |
| Real-time | Socket.IO Client v4 |
| Charts | Recharts |
| Notifications | React Hot Toast |
| PDF | jsPDF + jsPDF-AutoTable |
| QR Codes | qrcode.react |
| Styling | CSS Variables (dark / light mode) |
| PWA | CRA Service Worker + Web App Manifest |

---

## 🔐 Environment Variables

```env
REACT_APP_API_URL=http://localhost:8080/api
REACT_APP_SOCKET_URL=http://localhost:8080
REACT_APP_GOOGLE_MAPS_KEY=   # Optional — for map view
```

---

## 🗺️ OAuth2 Setup

Google / Facebook OAuth buttons on the login page redirect to:

```
GET /api/auth/oauth2/authorize/{google|facebook}
```

After authentication, your Spring Boot backend must redirect back to:

```
http://localhost:3000/oauth/callback?token=<JWT>&refreshToken=<RT>
```

The `OAuthCallbackPage` stores the tokens and navigates to the correct dashboard.

---

## 👤 Demo Credentials

| Role | Email | Password |
|------|-------|----------|
| Patient | patient@demo.com | Demo@1234 |
| Provider | provider@demo.com | Demo@1234 |
| Admin | admin@demo.com | Demo@1234 |

---

## 📁 Project Structure

```
src/
├── api/
│   └── axios.js              # JWT interceptors + refresh token rotation
├── components/               # 36 reusable components
│   ├── AppointmentCard.jsx
│   ├── BookingWizard.jsx
│   ├── ChatWidget.jsx
│   ├── ConfettiEffect.jsx
│   ├── CountdownTimer.jsx
│   ├── DragDropCalendar.jsx
│   ├── HeatmapCalendar.jsx
│   ├── Navbar.jsx
│   ├── NotificationDrawer.jsx
│   ├── ProgressStepper.jsx
│   ├── SkeletonLoader.jsx
│   ├── SlotCard.jsx
│   └── ...
├── context/
│   ├── AuthContext.jsx        # JWT auth + user state
│   ├── ThemeContext.jsx       # Dark / light toggle
│   ├── LanguageContext.jsx    # i18n
│   └── NotificationContext.jsx
├── hooks/
│   ├── useAuth.js
│   ├── useAutoSave.js
│   ├── useDebounce.js
│   ├── useGeolocation.js
│   ├── useNotifications.js
│   ├── usePullToRefresh.js
│   ├── useSocket.js
│   └── useTheme.js
├── layouts/
│   ├── AdminLayout.jsx
│   ├── ProviderLayout.jsx
│   └── UserLayout.jsx
├── pages/                    # 68 pages
│   ├── [Public]  LandingPage, LoginPage, RegisterPage, ...
│   ├── [User]    UserDashboard, FindProviders, UserBooking, ...
│   ├── [Provider] ProviderDashboard, ProviderSlots, ...
│   └── [Admin]   AdminDashboard, AdminUsers, AdminAnalytics, ...
├── routes/
│   └── AppRoutes.jsx
├── utils/
│   ├── animations.js
│   ├── emailTemplates.js     # 10 HTML email templates
│   ├── exportHelpers.js
│   ├── helpers.js
│   ├── i18n.js
│   ├── pdfGenerator.js
│   └── validators.js
├── App.js
├── index.js
└── styles.css
```

---

## ✅ Feature Coverage (210/210)

### Authentication & Security (#1–10)
- JWT access + refresh token with automatic rotation
- BCrypt password hashing (backend)
- Role-based access: USER / PROVIDER / ADMIN
- **OAuth2 Google & Facebook** (fixed: real redirect, not stub)
- 2FA via email/SMS (`TwoFactorPage`)
- Account lockout after 5 failed attempts (frontend timer)
- Password strength meter on registration
- Session management (`LoginHistoryPage`)
- Secure OTP-based password reset
- API rate limiting (backend)

### User Management (#11–20)
- Registration with email OTP verification
- Profile photo, bio, contact (`UserProfile`)
- Health profile — blood type, allergies, conditions
- Emergency contact management
- GDPR account deletion (`SettingsPage`)
- Activity log & login history (`LoginHistoryPage`)
- Language & timezone preferences (`SettingsPage`)
- Document vault (`DocumentVault`)
- Profile completeness score (`ProfileCompleteness`)
- Multi-device session management

### Provider (#21–30) · Booking (#31–50) · Payments (#51–60)
- Full slot CRUD, bulk templates, buffer times, blackout dates
- Group booking, recurring appointments, waitlist
- Stripe-ready checkout with card / UPI / wallet / net banking
- Tax calculation (18% GST), multi-currency (INR/USD/EUR/GBP/AED)
- PDF invoice download, refund processing, loyalty points deduction
- Budget tracker, spend analytics

### Notifications (#61–70)
- Email / SMS / Push (browser) with preference management
- 7-day, 24-hour, 1-hour reminders (email templates in `emailTemplates.js`)
- Waitlist alerts, provider approval, admin broadcasts
- Animated notification drawer with unread badge

### Analytics & Admin (#71–90)
- Live dashboard with animated counters (WebSocket updates)
- Monthly trend charts, revenue velocity, funnel, heatmap
- KPI goal tracker, cohort retention, provider leaderboard
- Feature flags, commission management, maintenance mode
- Full CSV audit log export

### Advanced Features (#91–210)
- AI provider recommendations, health score gamification
- Appointment streak tracker, confetti on first booking
- In-app chat with typing indicators, read receipts, emoji reactions, voice messages
- Video consultation (Zoom/Meet link), QR check-in
- Drag-and-drop rescheduling, pinch-to-zoom calendar
- Skeleton loaders, smooth page transitions, parallax landing
- Dark / light mode, multi-language (i18n), PWA (installable)
- 10 full HTML transactional email templates

---

## 🏗️ Building for Production

```bash
npm run build
```

Outputs to `build/` — serve with any static host or Nginx.

---

## 🔧 Backend Requirements

The frontend expects a REST API at `REACT_APP_API_URL` with the following base paths:

| Module | Prefix |
|--------|--------|
| Auth | `/auth/**` |
| User | `/user/**` |
| Provider | `/provider/**` |
| Appointments | `/appointments/**` |
| Payments | `/payments/**` |
| Notifications | `/notifications/**` |
| Admin | `/admin/**` |
| Slots | `/slots/**` |
| Chat | `/chat/**` |

WebSocket events are handled via Socket.IO on the same host.

---

*AppointMed © 2024 — 210-feature healthcare scheduling platform*
