/**
 * api/index.js — Central export for all AppointMed API services
 *
 * Mandatory APIs covered:
 *   POST /register      → authApi.register()
 *   POST /login         → authApi.login()
 *   GET  /slots         → slotsApi.getAvailable()
 *   POST /appointments  → appointmentsApi.book()
 *   PUT  /appointments/:id  → appointmentsApi.reschedule()
 *   DELETE /appointments/:id → appointmentsApi.cancel()
 *
 * Usage (named imports):
 *   import { authApi, appointmentsApi, slotsApi, adminApi } from './';
 *
 * Usage (direct imports):
 *   import authApi from './authApi';
 *   import slotsApi from './slotsApi';
 */

export { default as authApi }         from './authApi';
export { default as appointmentsApi } from './appointmentsApi';
export { default as slotsApi }        from './slotsApi';
export { default as adminApi }        from './adminApi';
export { default as userApi }         from './userApi';
export { default as providerApi }     from './providerApi';
export { default as API }             from './axios';   // raw axios instance
