# AppointMed — Digital Appointment Booking System

## Tech Stack
| Layer | Technology |
|-------|-----------|
| Frontend | React 18, React Router v6, Axios |
| Backend | Spring Boot 3.2, Java 21 |
| Database | MongoDB (with auto-indexing) |
| Auth | JWT HS512 + BCrypt + OAuth2 |
| Real-time | Socket.IO + STOMP WebSocket |
| Email | Gmail SMTP |
| Payments | Razorpay |

---

## Quick Start

### Prerequisites
- Java 21+
- Node.js 18+
- MongoDB 6+ (local or Atlas)

### 1. Start MongoDB
```bash
# Option A: Local MongoDB
mongod --dbpath /data/db

# Option B: Docker
cd server && docker-compose up -d
```

### 2. Run Backend
```bash
cd server
# Edit src/main/resources/application.properties:
#   spring.data.mongodb.uri=mongodb://localhost:27017/appointmed
#   spring.mail.username=YOUR_GMAIL
#   spring.mail.password=YOUR_APP_PASSWORD

mvn spring-boot:run
# Server starts at http://localhost:8080
# Swagger UI: http://localhost:8080/swagger-ui.html
```

### 3. Run Frontend
```bash
cd client
npm install
npm start
# App opens at http://localhost:3000
```

---

## Mandatory REST APIs (per specification)

| # | Method | Endpoint | Description |
|---|--------|----------|-------------|
| 1 | POST | `/api/auth/register` | User registration (BCrypt) |
| 2 | POST | `/api/auth/login` | JWT authentication |
| 3 | GET | `/api/slots` | View available slots |
| 4 | POST | `/api/appointments` | Book appointment |
| 5 | PUT | `/api/appointments/:id` | Reschedule |
| 6 | DELETE | `/api/appointments/:id` | Cancel |
| + | GET | `/api/admin/appointments` | Admin: all bookings |

Full documentation: **[API-DOCUMENTATION.md](./API-DOCUMENTATION.md)**

---

## Actors & Roles

| Actor | Role | Capabilities |
|-------|------|-------------|
| **User** | USER | Register, login, view slots, book/reschedule/cancel |
| **Provider** | PROVIDER | Manage slots, view/confirm appointments, manage schedule |
| **Admin** | ADMIN | View all bookings, manage users/providers, analytics |

---

## Project Structure
```
AppointMed-Final/
├── client/                          # React frontend
│   └── src/
│       ├── api/
│       │   ├── axios.js             # Axios instance + JWT interceptor
│       │   ├── authApi.js           # POST /register, POST /login, OTP, 2FA
│       │   ├── appointmentsApi.js   # Book, reschedule, cancel, list
│       │   ├── slotsApi.js          # GET /slots + provider slot management
│       │   ├── adminApi.js          # Admin: all bookings, users, providers
│       │   ├── userApi.js           # User profile, notifications
│       │   ├── providerApi.js       # Provider: slots, appointments, wallet
│       │   └── index.js             # Central export
│       ├── pages/                   # Route components
│       ├── layouts/                 # ProviderLayout, AdminLayout, UserLayout
│       ├── components/              # Shared UI components
│       ├── context/                 # AuthContext, ThemeContext, etc.
│       └── styles.css               # Global neon design system
│
└── server/                          # Spring Boot backend
    └── src/main/java/com/appointmed/
        ├── controller/
        │   ├── AuthController.java       # POST /register, POST /login
        │   ├── SlotController.java       # GET /slots, CRUD /provider/slots
        │   ├── AppointmentController.java# POST/PUT/DELETE /appointments
        │   ├── AdminController.java      # GET /admin/appointments (all bookings)
        │   ├── ProviderController.java   # Provider portal APIs
        │   └── UserController.java       # User profile & appointments
        ├── service/
        │   ├── AuthService.java          # BCrypt, JWT, OTP logic
        │   ├── AppointmentService.java   # Book, reschedule, cancel + business rules
        │   ├── SlotService.java          # Slot CRUD + availability engine
        │   ├── EmailService.java         # Email notifications
        │   ├── NotificationService.java  # In-app notifications
        │   └── AdminService.java         # Platform analytics & management
        ├── model/
        │   ├── User.java                 # MongoDB document
        │   ├── Provider.java
        │   ├── Slot.java
        │   └── Appointment.java
        ├── repository/                   # MongoRepository interfaces
        ├── config/
        │   ├── SecurityConfig.java       # JWT filter chain + CORS
        │   └── MongoIndexConfig.java     # Auto-creates MongoDB indexes
        ├── dto/
        │   ├── request/                  # BookAppointmentRequest, RescheduleRequest, etc.
        │   └── response/                 # AppointmentResponse, SlotResponse, etc.
        ├── exception/
        │   └── GlobalExceptionHandler.java # Centralized error handling
        └── security/
            ├── JwtTokenProvider.java     # HS512 token generation/validation
            └── JwtAuthFilter.java        # Request filter
```

---

## Non-Functional Requirements ✅

| Requirement | Implementation |
|------------|----------------|
| Secure password hashing | BCrypt strength 12 (SecurityConfig) |
| Token-based authentication | JWT HS512, 15min access + 7day refresh |
| Proper error handling | GlobalExceptionHandler → structured JSON errors |
| RESTful API structure | Standard HTTP verbs + status codes |
| Input validation | Jakarta @Valid + @NotBlank/@Email/@Size |
| MongoDB indexes | MongoIndexConfig — created on startup |

---

## Default Test Credentials
After running the app, register via `/api/auth/register` or use the UI.

For admin access, register with `"role": "ADMIN"` or update via MongoDB Compass:
```javascript
db.users.updateOne({ email: "admin@test.com" }, { $set: { role: "ADMIN" } })
```
