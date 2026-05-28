/**
 * userApi.js — User profile & account API service
 */
import API from './axios';

const userApi = {

  // ─── Profile ─────────────────────────────────────────────────────
  getProfile:    () =>         API.get('/user/profile').then((r) => r.data),
  updateProfile: (data) =>     API.put('/user/profile', data).then((r) => r.data),

  // Upload profile photo
  uploadPhoto: (file) => {
    const formData = new FormData();
    formData.append('file', file);
    return API.post('/user/photo', formData, {
      headers: { 'Content-Type': 'multipart/form-data' },
    }).then((r) => r.data);
  },

  // ─── Stats ───────────────────────────────────────────────────────
  getStats: () => API.get('/user/stats').then((r) => r.data),

  // ─── Appointments ────────────────────────────────────────────────
  getAppointments: (filter, page = 0, size = 20) =>
    API.get(`/user/appointments?filter=${filter || ''}&page=${page}&size=${size}`)
       .then((r) => r.data),

  // ─── Notifications ───────────────────────────────────────────────
  getNotifications: (page = 0, size = 20) =>
    API.get(`/user/notifications?page=${page}&size=${size}`).then((r) => r.data),
  markNotifRead:    (id) => API.patch(`/user/notifications/${id}/read`).then((r) => r.data),
  markAllRead:      () =>   API.patch('/user/notifications/read-all').then((r) => r.data),
  getUnreadCount:   () =>   API.get('/user/notifications/unread-count').then((r) => r.data),

  // ─── Account ─────────────────────────────────────────────────────
  deleteAccount: () => API.delete('/user/account').then((r) => r.data),
};

export default userApi;
