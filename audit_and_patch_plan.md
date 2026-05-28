# AppointMed — Audit & Patch Plan

## STEP 1: Audit Summary

### 1.1 Duplicate Endpoint Families (CRITICAL)

The project has **TWO parallel endpoint families** for the same operations:

| Operation | Family A (Original) | Family B (SlotModule v2) |
|-----------|---------------------|--------------------------|
| Browse slots | `GET /api/slots` (SlotController) | `GET /api/slots/v2` (SlotModuleController) |
| Book appointment | `POST /api/appointments` (AppointmentController) | `POST /api/appointments/v2` (SlotModuleController) |
| Reschedule | `PUT /api/appointments/{id}` (AppointmentController) | `PUT /api/appointments/v2/{id}` (SlotModuleController) |
| Cancel | `DELETE /api/appointments/{id}` (AppointmentController) | `DELETE /api/appointments/v2/{id}` (SlotModuleController) |
| Provider create slot | `POST /api/provider/slots` (SlotController) | `POST /api/providers/slots` (SlotModuleController) |
| Provider update slot | `PUT /api/provider/slots/{id}` (SlotController) | `PUT /api/providers/slots/{id}` (SlotModuleController) |
| Provider delete slot | `DELETE /api/provider/slots/{id}` (SlotController) | `DELETE /api/providers/slots/{id}` (SlotModuleController) |
| Provider list slots | `GET /api/provider/slots` (SlotController) | `GET /api/providers/slots` (SlotModuleController) |
| Admin slots | `GET /api/admin/slots` (SlotController) | `GET /api/admin/slots/v2` (SlotModuleController) |
| Admin appointments | `GET /api/admin/appointments` (AdminController) | `GET /api/admin/appointments/v2` (SlotModuleController) |

**Frontend usage:**
- Main pages ([slotsApi.js](file:///d:/PROJECT/client/src/api/slotsApi.js), [appointmentsApi.js](file:///d:/PROJECT/client/src/api/appointmentsApi.js), [providerApi.js](file:///d:/PROJECT/client/src/api/providerApi.js), [adminApi.js](file:///d:/PROJECT/client/src/api/adminApi.js)) → Use Family A endpoints
- Slot module pages ([slotModuleApi.js](file:///d:/PROJECT/client/src/api/slot/slotModuleApi.js)) → Use Family B (v2) endpoints
- Both are routed in [AppRoutes.jsx](file:///d:/PROJECT/client/src/routes/AppRoutes.jsx)

**Decision: KEEP Family A (Original).** The v2/SlotModule family is a parallel duplicate. The main pages all use Family A, and those are the primary user-facing flows. The slot module pages (v2) are secondary and mostly nested under `/dashboard/slots` etc.

### 1.2 HTTP Method Mismatches Between Frontend and Backend

| Frontend API Call | Frontend Method | Backend Method | Status |
|-------------------|----------------|----------------|--------|
| `providerApi.confirmAppt(id)` | `PATCH` | Both `PUT` (AppointmentController) and `PATCH` (ProviderController) exist | ✅ PATCH exists in ProviderController |
| `providerApi.completeAppt(id)` | `PATCH` | Both `PUT` (AppointmentController) and `PATCH` (ProviderController) exist | ✅ PATCH exists in ProviderController |
| `providerApi.noShowAppt(id)` | `PATCH` | Both `PUT` (AppointmentController) and `PATCH` (ProviderController) exist | ✅ PATCH exists in ProviderController |
| `appointmentsApi.confirm(id)` | `PUT` | `PUT` mapping exists in AppointmentController | ✅ OK |
| `appointmentsApi.complete(id)` | `PATCH` | `PUT` in AppointmentController, `PATCH` in ProviderController | ⚠️ Ambiguous |

### 1.3 `GET /api/appointments/admin/all` vs `GET /api/admin/appointments`

- [AppointmentController](file:///d:/PROJECT/server/src/main/java/com/appointmed/controller/AppointmentController.java#39-398) has `@GetMapping("/admin/all")` which maps to `/api/appointments/admin/all`
- [AdminController](file:///d:/PROJECT/server/src/main/java/com/appointmed/controller/AdminController.java#39-446) has `@GetMapping("/appointments")` which maps to `/api/admin/appointments`
- Frontend `adminApi.getAllAppointments()` → calls `/admin/appointments` ✅ matches AdminController

> [!NOTE]
> The `/api/appointments/admin/all` endpoint in AppointmentController is dead code — no frontend calls it. Not harmful but redundant.

### 1.4 Endpoint Conflicts — Potential Ambiguous Mappings

**`PATCH /api/appointments/{id}/confirm`:**
- ProviderController: `@PatchMapping("/api/appointments/{id}/confirm")`
- These exist independently, no clash.

**`GET /api/provider/appointments` vs `GET /api/appointments/provider`:**
- MissingEndpointsController: `@GetMapping("/api/provider/appointments")`  
- ProviderController: `@GetMapping("/api/appointments/provider")`
- Frontend: `providerApi.getAppointments(filter)` → calls `/appointments/provider?filter=...` (ProviderController)
- Front-end `appointmentsApi.getProviderAppointments(filter)` → also calls `/appointments/provider?filter=...`
- Both match ProviderController ✅

### 1.5 No Build/Runtime Blockers Identified

- [pom.xml](file:///d:/PROJECT/server/pom.xml) already sets `java.version=17` ✅
- Switch expressions with `->` are Java 14+ and work on Java 17 ✅
- No pattern matching `case Type t ->` (Java 21-only) found ✅
- CRA/React 18 setup looks standard ✅
- [.env](file:///d:/PROJECT/client/.env) correctly sets `REACT_APP_API_URL=http://localhost:8080/api` ✅
- Proxy set to `http://localhost:8080` ✅
- [SecurityConfig](file:///d:/PROJECT/server/src/main/java/com/appointmed/config/SecurityConfig.java#23-112) CORS allows `http://localhost:3000` ✅

### 1.6 Missing Backend Endpoints for Frontend Calls

Several frontend API calls may not have corresponding backend endpoints. Let me verify a few:

| Frontend Call | Expected Backend | Exists? |
|---------------|-----------------|---------|
| `GET /reviews/provider/{id}` | ProviderController `@GetMapping("/api/providers/{id}/reviews")` | ⚠️ Path mismatch: FE calls `/reviews/provider/{id}`, BE has `/providers/{id}/reviews` |
| `POST /provider/photo` | ProviderController has `/api/provider/profile/photo` | ⚠️ Path mismatch: FE calls `/provider/photo`, BE has `/provider/profile/photo` |

### 1.7 Frontend Broken Patterns

- The routes file imports [AdminPages.jsx](file:///d:/PROJECT/client/src/pages/slot/AdminPages.jsx) which exports `{ AdminAppointmentsPage, SlotDetailPage, AppointmentDetailPage }` — but these are from the v2 slot module and are redundant with the main `AdminAppointments` page. They're imported but route paths for `SlotDetailPage` and `AppointmentDetailPage` are never defined in AppRoutes.

---

## STEP 2: Patch Plan

### Strategy: Ultra-conservative. Minimum files changed.

**Key insight:** The main pages all use Family A endpoints ([slotsApi.js](file:///d:/PROJECT/client/src/api/slotsApi.js), [appointmentsApi.js](file:///d:/PROJECT/client/src/api/appointmentsApi.js), etc.), and those endpoints exist in the backend. The primary issue is a few mismatched paths between frontend API calls and backend endpoints.

### Files to Patch (First Batch — max 3 files):

1. **[client/src/api/providerApi.js](file:///d:/PROJECT/client/src/api/providerApi.js)** — Fix review endpoint path and photo endpoint path
   - [getReviews](file:///d:/PROJECT/client/src/api/providerApi.js#15-16): `/reviews/provider/${id}` → `/providers/${id}/reviews`
   - [uploadPhoto](file:///d:/PROJECT/client/src/api/providerApi.js#20-26): `/provider/photo` → `/provider/profile/photo`

2. **[client/src/api/appointmentsApi.js](file:///d:/PROJECT/client/src/api/appointmentsApi.js)** — Fix [complete](file:///d:/PROJECT/server/src/main/java/com/appointmed/controller/AppointmentController.java#379-387) method: uses `PATCH` but [AppointmentController](file:///d:/PROJECT/server/src/main/java/com/appointmed/controller/AppointmentController.java#39-398) only has `PUT`. The `PATCH` mapping only exists in [ProviderController](file:///d:/PROJECT/server/src/main/java/com/appointmed/controller/ProviderController.java#21-505). Since this is called from both User-facing (view) and Provider contexts, keep `PATCH` since ProviderController has it.
   - Actually: `appointmentsApi.confirm(id)` uses `PUT` → AppointmentController has `@PutMapping("/{id}/confirm")` ✅
   - `appointmentsApi.complete(id)` uses `PATCH` → Only ProviderController has `@PatchMapping` ✅ (AppointmentController has `@PutMapping` but that's a different method)
   - These are fine as-is because Spring will route to the correct controller.

3. **[client/src/routes/AppRoutes.jsx](file:///d:/PROJECT/client/src/routes/AppRoutes.jsx)** — Remove unused v2 slot module route imports that create dead routes to avoid confusion (the `SlotDetailPage` and `AppointmentDetailPage` are imported but never routed)

### What NOT to change:
- Backend controllers — they all compile and work
- Main page components — they use correct API calls
- Auth flow — works correctly
- CSS — no changes needed
- Layouts — functional

---

> [!IMPORTANT]
> **After this batch:** Verify build succeeds, then continue with any remaining issues if found.
