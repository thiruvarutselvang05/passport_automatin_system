/**
 * slotsApi.js — Appointment Slots API service
 *
 * Covers mandatory API:
 *   GET /api/slots — view available appointment slots
 *
 * Plus provider slot management:
 *   POST   /api/provider/slots       — create slot
 *   PUT    /api/provider/slots/:id   — update slot
 *   DELETE /api/provider/slots/:id   — delete slot
 *   GET    /api/provider/slots       — list own slots
 */
import API from './axios';

const slotsApi = {

  // ─── GET /slots — available slots (public, no auth required) ───
  /**
   * Fetch available appointment slots with optional filters.
   *
   * @param {{ providerId?, date?, specialization?, minPrice?, maxPrice? }} filters
   * @returns {Promise<SlotResponse[]>}
   *
   * Example:
   *   slotsApi.getAvailable({ date: '2026-04-15', specialization: 'Cardiology' })
   */
  getAvailable: (filters = {}) => {
    const params = new URLSearchParams();
    if (filters.providerId)     params.append('providerId',     filters.providerId);
    if (filters.date)           params.append('date',           filters.date);
    if (filters.specialization) params.append('specialization', filters.specialization);
    if (filters.minPrice)       params.append('minPrice',       filters.minPrice);
    if (filters.maxPrice)       params.append('maxPrice',       filters.maxPrice);
    const query = params.toString() ? `?${params}` : '';
    return API.get(`/slots${query}`).then((r) => r.data);
  },

  // ─── GET /slots/:id — single slot details ────────────────────────
  getById: (id) =>
    API.get(`/slots/${id}`).then((r) => r.data),

  // ─── GET /slots/provider/:providerId — slots by provider (public) ─
  getByProvider: (providerId) =>
    API.get(`/slots/provider/${providerId}`).then((r) => r.data),

  // ─── Provider: GET /provider/slots — own slots ────────────────────
  getMySlots: () =>
    API.get('/provider/slots').then((r) => r.data),

  // ─── Provider: POST /provider/slots — create a slot ──────────────
  /**
   * Create a new availability slot.
   *
   * @param {{ startTime, endTime, price, capacity, durationMinutes?, isRecurring?, recurringRule? }} data
   * @returns {Promise<Slot>}
   *
   * Example:
   *   slotsApi.create({
   *     startTime: '2026-04-15T09:00:00',
   *     endTime:   '2026-04-15T09:30:00',
   *     price: 500,
   *     capacity: 1
   *   })
   */
  create: (data) =>
    API.post('/provider/slots', data).then((r) => r.data),

  // ─── Provider: PUT /provider/slots/:id — update a slot ───────────
  /**
   * Update slot properties (partial update supported).
   *
   * @param {string} id
   * @param {{ price?, capacity?, status?, visibility? }} updates
   */
  update: (id, updates) =>
    API.put(`/provider/slots/${id}`, updates).then((r) => r.data),

  // ─── Provider: DELETE /provider/slots/:id — delete a slot ────────
  delete: (id) =>
    API.delete(`/provider/slots/${id}`).then((r) => r.data),

  // ─── Admin: GET /admin/slots — all slots ─────────────────────────
  adminGetAll: (page = 0, size = 50) =>
    API.get(`/admin/slots?page=${page}&size=${size}`).then((r) => r.data),

  // ─── Admin: GET /admin/slots/stats ───────────────────────────────
  adminGetStats: () =>
    API.get('/admin/slots/stats').then((r) => r.data),
};

export default slotsApi;
