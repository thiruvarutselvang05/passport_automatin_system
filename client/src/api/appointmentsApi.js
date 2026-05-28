/**
 * appointmentsApi.js — Appointments API service
 *
 * Covers all mandatory APIs:
 *   POST   /api/appointments       — book appointment
 *   PUT    /api/appointments/:id   — reschedule appointment
 *   DELETE /api/appointments/:id   — cancel appointment
 *
 * Plus:
 *   GET    /api/appointments       — user's appointments
 *   GET    /api/appointments/:id   — get by ID
 *   GET    /api/admin/appointments — admin: all bookings
 */
import API from './axios';

const appointmentsApi = {

  // ─── POST /appointments — Book appointment ────────────────────────
  /**
   * Book a new appointment.
   *
   * @param {{
   *   slotId: string,
   *   providerId: string,
   *   notes?: string,
   *   paymentMethod?: 'card' | 'wallet' | 'cash',
   *   couponCode?: string,
   *   useLoyaltyPoints?: boolean
   * }} data
   * @returns {Promise<Appointment>}
   *
   * Example:
   *   appointmentsApi.book({
   *     slotId: 'abc123',
   *     providerId: 'prov456',
   *     paymentMethod: 'card'
   *   })
   */
  book: (data) =>
    API.post('/appointments', data).then((r) => r.data),

  // ─── PUT /appointments/:id — Reschedule ───────────────────────────
  /**
   * Reschedule an existing appointment to a new slot.
   *
   * @param {string} id  — appointment ID
   * @param {{ newSlotId: string, reason?: string }} data
   * @returns {Promise<Appointment>}
   */
  reschedule: (id, data) =>
    API.put(`/appointments/${id}`, data).then((r) => r.data),

  // ─── DELETE /appointments/:id — Cancel ───────────────────────────
  /**
   * Cancel an appointment. Server handles refund and slot release.
   *
   * @param {string} id  — appointment ID
   * @returns {Promise<Appointment>}  — updated appointment with status CANCELLED
   */
  cancel: (id) =>
    API.delete(`/appointments/${id}`).then((r) => r.data),

  // ─── PATCH /appointments/:id/cancel — Cancel with reason ─────────
  cancelWithReason: (id, reason) =>
    API.patch(`/appointments/${id}/cancel`, { reason }).then((r) => r.data),

  // ─── GET /appointments — User's appointments ──────────────────────
  /**
   * Get all appointments for the authenticated user.
   *
   * @param {{ status?, page?, size? }} params
   * @returns {Promise<{ content: Appointment[], totalElements, page, size, totalPages }>}
   */
  getMyAppointments: (params = {}) => {
    const query = new URLSearchParams();
    if (params.status) query.append('status', params.status);
    if (params.page !== undefined) query.append('page', params.page);
    if (params.size  !== undefined) query.append('size',  params.size);
    const qs = query.toString() ? `?${query}` : '';
    return API.get(`/appointments${qs}`).then((r) => r.data);
  },

  // ─── GET /appointments/:id — Get by ID ───────────────────────────
  getById: (id) =>
    API.get(`/appointments/${id}`).then((r) => r.data),

  // ─── POST /appointments/recurring — Recurring booking ────────────
  bookRecurring: (data) =>
    API.post('/appointments/recurring', data).then((r) => r.data),

  previewRecurring: (data) =>
    API.post('/appointments/recurring/preview', data).then((r) => r.data),

  // ─── POST /appointments/:id/checkin — QR check-in ─────────────────
  checkIn: (id) =>
    API.post(`/appointments/${id}/checkin`).then((r) => r.data),

  // ─── POST /appointments/:id/feedback ─────────────────────────────
  submitFeedback: (id, data) =>
    API.post(`/appointments/${id}/feedback`, data).then((r) => r.data),

  // ─── GET /appointments/:id/followup ──────────────────────────────
  getFollowUp: (id) =>
    API.get(`/appointments/${id}/followup`).then((r) => r.data),

  // ─── Provider appointment actions ────────────────────────────────
  confirm:   (id) => API.patch(`/appointments/${id}/confirm`).then((r) => r.data),
  complete:  (id) => API.patch(`/appointments/${id}/complete`).then((r) => r.data),
  markNoShow:(id) => API.patch(`/appointments/${id}/no-show`).then((r) => r.data),

  // ─── GET /user/appointments — user dashboard ─────────────────────
  getUserAppointments: (filter, page = 0, size = 20) =>
    API.get(`/user/appointments?filter=${filter || ''}&page=${page}&size=${size}`)
       .then((r) => r.data),

  // ─── Provider appointments ────────────────────────────────────────
  getProviderAppointments: (filter = 'all') =>
    API.get(`/appointments/provider?filter=${filter}`).then((r) => r.data),

  getProviderStats: () =>
    API.get('/provider/stats').then((r) => r.data),

  // ─── Admin: GET /admin/appointments — all bookings ───────────────
  /**
   * Admin: view ALL bookings across all users/providers.
   * Requires ADMIN role.
   *
   * @param {{ status?, userId?, providerId?, date?, page?, size? }} params
   */
  adminGetAll: (params = {}) => {
    const query = new URLSearchParams();
    if (params.status)     query.append('status',     params.status);
    if (params.userId)     query.append('userId',     params.userId);
    if (params.providerId) query.append('providerId', params.providerId);
    if (params.date)       query.append('date',       params.date);
    if (params.page !== undefined) query.append('page', params.page);
    if (params.size !== undefined) query.append('size', params.size);
    const qs = query.toString() ? `?${query}` : '';
    return API.get(`/admin/appointments${qs}`).then((r) => r.data);
  },

  adminCancel: (id, reason) =>
    API.put(`/admin/appointments/${id}/cancel`, { reason }).then((r) => r.data),
};

export default appointmentsApi;
