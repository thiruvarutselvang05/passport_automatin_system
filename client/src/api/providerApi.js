/**
 * providerApi.js — Provider management API service
 */
import API from './axios';

const providerApi = {

  // ─── Public ──────────────────────────────────────────────────────
  getAll: (params = {}) => {
    const q = new URLSearchParams(params).toString();
    return API.get(`/providers${q ? '?' + q : ''}`).then((r) => r.data);
  },
  getById:       (id) =>    API.get(`/providers/${id}`).then((r) => r.data),
  getSlots:      (id) =>    API.get(`/slots/provider/${id}`).then((r) => r.data),
  getReviews:    (id) =>    API.get(`/providers/${id}/reviews`).then((r) => r.data),

  // ─── Own profile (authenticated provider) ────────────────────────
  getMyProfile:  () =>         API.get('/provider/profile').then((r) => r.data),
  updateProfile: (data) =>     API.put('/provider/profile', data).then((r) => r.data),
  uploadPhoto:   (file) => {
    const fd = new FormData(); fd.append('file', file);
    return API.post('/provider/profile/photo', fd, {
      headers: { 'Content-Type': 'multipart/form-data' }
    }).then((r) => r.data);
  },

  // ─── Slots (provider manages own slots) ──────────────────────────
  getMySlots:    ()          => API.get('/provider/slots').then((r) => r.data),
  createSlot:    (data)      => API.post('/provider/slots', data).then((r) => r.data),
  updateSlot:    (id, data)  => API.put(`/provider/slots/${id}`, data).then((r) => r.data),
  deleteSlot:    (id)        => API.delete(`/provider/slots/${id}`).then((r) => r.data),

  // ─── Appointments ────────────────────────────────────────────────
  getAppointments: (filter = 'all') =>
    API.get(`/appointments/provider?filter=${filter}`).then((r) => r.data),
  confirmAppt:   (id) =>   API.patch(`/appointments/${id}/confirm`).then((r) => r.data),
  completeAppt:  (id) =>   API.patch(`/appointments/${id}/complete`).then((r) => r.data),
  noShowAppt:    (id) =>   API.patch(`/appointments/${id}/no-show`).then((r) => r.data),
  cancelAppt:    (id, reason) =>
    API.patch(`/appointments/${id}/cancel`, { reason }).then((r) => r.data),

  // ─── Blackout dates ───────────────────────────────────────────────
  getBlackout:   () =>      API.get('/provider/blackout').then((r) => r.data),
  addBlackout:   (data) =>  API.post('/provider/blackout', data).then((r) => r.data),
  deleteBlackout:(id) =>    API.delete(`/provider/blackout/${id}`).then((r) => r.data),

  // ─── Stats & analytics ───────────────────────────────────────────
  getStats:         () =>   API.get('/provider/stats').then((r) => r.data),
  getEarnings:      () =>   API.get('/provider/earnings').then((r) => r.data),
  getWeeklyRevenue: () =>   API.get('/provider/revenue/weekly').then((r) => r.data),

  // ─── Wallet ───────────────────────────────────────────────────────
  getWallet:      () =>         API.get('/provider/wallet').then((r) => r.data),
  linkBankAccount:(data) =>     API.put('/provider/wallet/bank', data).then((r) => r.data),
  requestPayout:  (amount) =>   API.post('/provider/wallet/payout', { amount }).then((r) => r.data),

  // ─── Services / pricing ──────────────────────────────────────────
  getServices:    () =>         API.get('/provider/services').then((r) => r.data),
  updateServices: (data) =>     API.put('/provider/services', data).then((r) => r.data),
};

export default providerApi;
