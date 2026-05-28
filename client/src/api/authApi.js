/**
 * authApi.js — Authentication API service
 *
 * Covers mandatory APIs:
 *   POST /api/auth/register  — user registration (bcrypt password hashing on server)
 *   POST /api/auth/login     — JWT authentication
 *
 * Plus: OTP verification, password reset, 2FA, OAuth2, refresh token
 */
import API from './axios';

const authApi = {

  // ─── POST /register ─────────────────────────────────────
  /**
   * Register a new user account.
   * Server hashes password with BCrypt (strength 12).
   *
   * @param {{ firstName, lastName, email, password, phone?, role? }} data
   * @returns {Promise<{ requiresVerification, pendingEmail }>}
   */
  register: (data) =>
    API.post('/auth/register', data).then((r) => r.data),

  // ─── POST /login ─────────────────────────────────────────
  /**
   * Login with email + password. Returns JWT access + refresh tokens.
   *
   * @param {{ email, password }} data
   * @returns {Promise<{ accessToken, refreshToken, user }>}
   */
  login: (data) =>
    API.post('/auth/login', data).then((r) => r.data),

  // ─── GET /auth/me ─────────────────────────────────────────
  getMe: () =>
    API.get('/auth/me').then((r) => r.data),

  // ─── POST /auth/refresh ───────────────────────────────────
  refreshToken: (refreshToken) =>
    API.post('/auth/refresh', { refreshToken }).then((r) => r.data),

  // ─── OTP flow ─────────────────────────────────────────────
  sendOtp:    (email)            => API.post('/auth/send-otp',  { email }).then((r) => r.data),
  verifyOtp:  (email, otp, purpose = 'verify') =>
    API.post('/auth/verify-otp', { email, otp, purpose }).then((r) => r.data),
  resendOtp:  (email)            => API.post('/auth/resend-otp', { email }).then((r) => r.data),

  // ─── Password reset ───────────────────────────────────────
  forgotPassword: (email) =>
    API.post('/auth/forgot-password', { email }).then((r) => r.data),
  resetPassword: (email, otp, newPassword) =>
    API.post('/auth/reset-password', { email, otp, newPassword }).then((r) => r.data),
  changePassword: (oldPassword, newPassword) =>
    API.put('/auth/change-password', { oldPassword, newPassword }).then((r) => r.data),

  // ─── 2FA ──────────────────────────────────────────────────
  setup2FA:   () =>          API.post('/auth/2fa/setup').then((r) => r.data),
  verify2FA:  (code, secret) => API.post('/auth/2fa/verify', { code, secret }).then((r) => r.data),
  disable2FA: () =>          API.post('/auth/2fa/disable').then((r) => r.data),

  // ─── OAuth2 / Google ──────────────────────────────────────
  loginWithGoogleToken: (idToken) =>
    API.post('/auth/google/token', { idToken }).then((r) => r.data),

  // ─── Session management ───────────────────────────────────
  getSessions:        () =>             API.get('/auth/sessions').then((r) => r.data),
  revokeSession:      (sessionId) =>    API.delete(`/auth/sessions/${sessionId}`).then((r) => r.data),
  revokeAllSessions:  () =>             API.delete('/auth/sessions').then((r) => r.data),

  // ─── Login history ────────────────────────────────────────
  getLoginHistory: () =>
    API.get('/auth/login-history').then((r) => r.data),

  // ─── Provider registration ────────────────────────────────
  registerProvider: (data) =>
    API.post('/auth/register/provider', data).then((r) => r.data),
};

export default authApi;
