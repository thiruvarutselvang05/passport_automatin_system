# AppointMed Server — All Fixes Applied (v3 Final)

## 🔴 CRASH FIXES (would prevent `mvn spring-boot:run` from starting)

| # | File | Problem | Fix |
|---|------|---------|-----|
| 1 | `SocketIOServerConfig.java` | Bound to `server.port=8080` — same port as Tomcat → `Address already in use` at startup | Changed to dedicated `${socketio.port:9092}`. Spring Boot HTTP stays on 8080, Socket.IO on 9092 |
| 2 | `application.properties` | `app.mail.from` property missing → `IllegalArgumentException` when `EmailService` initialised | Added `app.mail.from=${spring.mail.username}` |
| 3 | `MiscControllers.java` | `RecommendationController` + `NewFeaturesController.RecommendationsController` both mapped to `/api/recommendations` → `Ambiguous mapping` | Removed duplicate `RecommendationController` from `MiscControllers.java` |
| 4 | `NewFeaturesController.java` | `AdvancedAnalyticsController` duplicated `GET /api/admin/providers` already in `AdminController` → `Ambiguous mapping` | Removed `AdvancedAnalyticsController`; analytics endpoints (`/funnel`, `/heatmap`, `/velocity`, `/by-specialization`) moved into `AdminController` |
| 5 | `MiscControllers.java` | `CalendarController` duplicated `@RequestMapping("/api/calendar")` from the standalone `CalendarController.java` | Removed from `MiscControllers.java` |
| 6 | `NewFeaturesController.java` | `CalendarSyncController` also duplicated `@RequestMapping("/api/calendar")` | Removed from `NewFeaturesController.java` |

## 🟡 RUNTIME BUG FIXES

| # | File | Problem | Fix |
|---|------|---------|-----|
| 7 | `AppointMedApplication.java` | `@Async` on `EmailService` methods was silently ignored — emails blocked the HTTP thread | Added `@EnableAsync` to application class |
| 8 | `AppointmentScheduler.java` | `detectNoShows()` called `a.getStartTime().isBefore(cutoff)` without null check → NPE on appointments with null `startTime` | Added `a.getStartTime() != null &&` guard |
| 9 | `socket.js` (client) | Connected to `localhost:8080` — which is just Spring Boot HTTP, not Socket.IO | Updated to `localhost:9092` |
| 10 | `client/.env` | `REACT_APP_SOCKET_URL` pointed to port 8080 | Updated to port 9092 |

## ✅ NEW FEATURES / IMPROVEMENTS

- `CalendarController.java` — new standalone class with all calendar endpoints cleanly in one place  
- `AdminController.java` — added `PaymentRepository` injection + analytics endpoints moved in  
- `SocketIOServerConfig` — wrapped in try/catch so a port conflict is non-fatal (REST API still starts)  
- `application.properties` — added `spring.task.execution.*` thread pool settings for `@Async` emails  

---

## 🚀 How to Run

### Prerequisites
- Java 21
- Maven 3.9+
- MongoDB running on `localhost:27017`

### Steps
```bash
# 1. Clone / extract project
cd server/

# 2. (Optional) Edit application.properties — set your Gmail + Google/Facebook OAuth credentials

# 3. Start
mvn spring-boot:run
```

### Ports used
| Service | Port |
|---------|------|
| Spring Boot REST API | 8080 |
| Socket.IO (real-time) | 9092 |
| MongoDB | 27017 |
| React client | 3000 |

### Test the server is up
```
GET http://localhost:8080/actuator/health
→ {"status":"UP"}
```
