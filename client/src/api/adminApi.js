/**
 * adminApi.js — Admin API service
 * Requires ADMIN role (enforced server-side via JWT + SecurityConfig)
 */
import API from './axios';

const adminApi = {

  // ─── Dashboard stats ─────────────────────────────────────────────
  getStats: () => API.get('/admin/stats').then((r) => r.data),
  getAnalytics: (days = 30) => API.get(`/admin/analytics?days=${days}`).then((r) => r.data),

  // ─── Users ───────────────────────────────────────────────────────
  getUsers:     (params = {}) => {
    const q = new URLSearchParams(params).toString();
    return API.get(`/admin/users${q ? '?' + q : ''}`).then((r) => r.data);
  },
  getUser:      (id) =>        API.get(`/admin/users/${id}`).then((r) => r.data),
  updateUser:   (id, data) =>  API.put(`/admin/users/${id}`, data).then((r) => r.data),
  deleteUser:   (id) =>        API.delete(`/admin/users/${id}`).then((r) => r.data),
  suspendUser:  (id) =>        API.put(`/admin/users/${id}/suspend`).then((r) => r.data),
  activateUser: (id) =>        API.put(`/admin/users/${id}/activate`).then((r) => r.data),

  // ─── Providers ───────────────────────────────────────────────────
  getProviders:     (params = {}) => {
    const q = new URLSearchParams(params).toString();
    return API.get(`/admin/providers${q ? '?' + q : ''}`).then((r) => r.data);
  },
  approveProvider:  (id) =>   API.put(`/admin/providers/${id}/approve`).then((r) => r.data),
  suspendProvider:  (id) =>   API.put(`/admin/providers/${id}/suspend`).then((r) => r.data),
  activateProvider: (id) =>   API.put(`/admin/providers/${id}/activate`).then((r) => r.data),
  deleteProvider:   (id) =>   API.delete(`/admin/providers/${id}`).then((r) => r.data),

  // ─── All appointments (mandatory API) ────────────────────────────
  /**
   * Admin view of ALL bookings.
   * @param {{ status?, userId?, providerId?, date?, page?, size? }} params
   */
  getAllAppointments: (params = {}) => {
    const q = new URLSearchParams(params).toString();
    return API.get(`/admin/appointments${q ? '?' + q : ''}`).then((r) => r.data);
  },
  getAppointment:   (id) =>         API.get(`/admin/appointments/${id}`).then((r) => r.data),
  cancelAppointment:(id, reason) => API.put(`/admin/appointments/${id}/cancel`, { reason }).then((r) => r.data),

  // ─── Slots ───────────────────────────────────────────────────────
  getAllSlots:  (page = 0, size = 50) => API.get(`/admin/slots?page=${page}&size=${size}`).then((r) => r.data),
  getSlotStats: () =>                   API.get('/admin/slots/stats').then((r) => r.data),

  // ─── Audit log ───────────────────────────────────────────────────
  getAuditLog: (page = 0, size = 50) =>
    API.get(`/admin/audit?page=${page}&size=${size}`).then((r) => r.data),

  // ─── Notifications broadcast ──────────────────────────────────────
  broadcast: (title, message, type = 'SYSTEM') =>
    API.post('/admin/notifications/broadcast', { title, message, type }).then((r) => r.data),

  // ─── Coupons ─────────────────────────────────────────────────────
  getCoupons:    () =>          API.get('/admin/coupons').then((r) => r.data),
  createCoupon:  (data) =>      API.post('/admin/coupons', data).then((r) => r.data),
  deleteCoupon:  (id) =>        API.delete(`/admin/coupons/${id}`).then((r) => r.data),

  // ─── Support tickets ─────────────────────────────────────────────
  getSupportTickets: (page = 0, size = 20) =>
    API.get(`/admin/support?page=${page}&size=${size}`).then((r) => r.data),
};

export default adminApi;
