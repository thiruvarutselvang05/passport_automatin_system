# 🏥 AppointMed — Spring Boot + MongoDB Backend

Full REST API + WebSocket server for the AppointMed client. Implements all **210 features**.

---

## 🚀 Quick Start

### Prerequisites
- Java 17+
- Maven 3.8+
- MongoDB 6+ (local or Atlas)

```bash
# 1. Clone and configure
cp src/main/resources/application.properties src/main/resources/application-local.properties
# Edit credentials (MongoDB URI, mail, OAuth2 client IDs, Stripe key)

# 2. Start MongoDB
mongod --dbpath ./data

# 3. Run
mvn spring-boot:run

# Server starts at http://localhost:8080
```

---

## 📋 API Overview

| Module | Base Path | Key Operations |
|--------|-----------|----------------|
| Auth | `/api/auth` | register, login, refresh, forgot-password, 2FA, WebAuthn, OAuth2 |
| Users | `/api/users`, `/api/user` | profile, preferences, loyalty, budget, gamification, GDPR |
| Providers | `/api/providers`, `/api/provider` | CRUD, slots, earnings, analytics, blackout |
| Appointments | `/api/appointments` | book, reschedule, cancel, recurring, group |
| Slots | `/api/slots` | create, bulk-create, search, update, delete |
| Payments | `/api/payments` | list, stats, invoice download |
| Notifications | `/api/notifications` | list, mark-read, broadcast |
| Chat | `/api/chat` | rooms, messages, reactions, voice |
| Admin | `/api/admin` | dashboard, users, providers, analytics, KPI, audit, impersonate |
| Documents | `/api/documents` | upload, list, delete medical records |
| Reviews | `/api/reviews` | submit, list by provider |
| Coupons | `/api/coupons` | validate |
| Subscriptions | `/api/subscriptions` | current, subscribe, cancel, billing |
| Support | `/api/support` | tickets CRUD |
| Calendar | `/api/calendar` | Google/Outlook auth URL, iCal export |
| Recommendations | `/api/recommendations` | AI provider picks, insights, health tips |
| Referrals | `/api/referrals` | referral code, stats |
| Waitlist | `/api/waitlist` | list, remove |

---

## 🔐 OAuth2 Setup

1. Create Google OAuth2 credentials at https://console.cloud.google.com
2. Add authorized redirect URI: `http://localhost:8080/api/auth/oauth2/callback/google`
3. Set `REACT_APP_API_URL` on frontend to `http://localhost:8080/api`

After login, backend redirects to:
```
http://localhost:3000/oauth/callback?token=<JWT>&refreshToken=<RT>
```

---

## 🔌 WebSocket Events

Connect to: `ws://localhost:8080/ws` (SockJS)

| Event / Topic | Direction | Description |
|---------------|-----------|-------------|
| `/topic/activity` | Server → All | Live platform stats every 10s |
| `/topic/chat/{roomId}` | Both | Chat messages |
| `/topic/chat.typing/{roomId}` | Both | Typing indicators |
| `/topic/slots/{slotId}` | Server → All | Slot availability updates |
| `/topic/slots/{slotId}/viewers` | Server → All | Viewer count |
| `/user/{userId}/queue/notifications` | Server → User | Push notifications |
| `/user/{userId}/queue/events` | Server → User | Events (FIRST_BOOKING, etc.) |
| `/topic/announcements` | Server → All | Admin broadcasts |

---

## ⏰ Scheduled Jobs

| Job | Schedule | Feature |
|-----|----------|---------|
| Expire past slots | Every 30 min | #44 |
| 7-day reminders | Daily 8 AM | #205 |
| 24-hour reminders | Every hour | #206 |
| 1-hour reminders | Every 15 min | #207 |
| No-show detection | Every 30 min | #208 |
| Weekly summary email | Sunday 8 PM | #209 |
| Live feed broadcast | Every 10 sec | #94 |

---

## 🗄️ MongoDB Collections

| Collection | Model |
|-----------|-------|
| `users` | User |
| `providers` | Provider |
| `slots` | Slot |
| `appointments` | Appointment |
| `payments` | Payment |
| `notifications` | Notification |
| `reviews` | Review |
| `chat_rooms` | ChatRoom |
| `chat_messages` | ChatMessage |
| `coupons` | Coupon |
| `subscriptions` | Subscription |
| `support_tickets` | SupportTicket |
| `waitlist` | Waitlist |
| `medical_documents` | MedicalDocument |
| `audit_logs` | AuditLog |
| `login_history` | LoginHistory |

---

## 🏗️ Project Structure

```
src/main/java/com/appointmed/
├── AppointMedApplication.java
├── config/
│   ├── SecurityConfig.java        # JWT + OAuth2 + CORS
│   └── WebSocketConfig.java       # STOMP + JWT auth
├── controller/
│   ├── AuthController.java        # /api/auth/**
│   ├── UserController.java        # /api/user/**, /api/users/**
│   ├── ProviderController.java    # /api/provider/**, /api/providers/**, /api/slots/**, /api/reviews/**
│   ├── AppointmentController.java # /api/appointments/**, /api/waitlist/**
│   ├── AdminController.java       # /api/admin/**
│   └── MiscControllers.java       # chat, notifications, payments, documents, coupons, calendar, etc.
├── model/                         # 16 MongoDB documents
├── repository/                    # All MongoRepository interfaces
├── service/
│   ├── AuthService.java
│   ├── AppointmentService.java
│   ├── SlotService.java
│   ├── AdminService.java
│   ├── NotificationService.java
│   └── EmailService.java          # All 10 email templates
├── security/
│   ├── JwtTokenProvider.java
│   ├── JwtAuthFilter.java
│   └── oauth2/OAuth2SuccessHandler.java
├── scheduler/
│   └── AppointmentScheduler.java  # 6 scheduled jobs
├── socket/
│   └── LiveFeedController.java    # WebSocket live feed
└── exception/
    └── GlobalExceptionHandler.java
```

---

*AppointMed Server © 2024 — 210-feature healthcare scheduling platform*
