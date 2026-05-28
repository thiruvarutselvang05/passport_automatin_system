export const formatDateTime = (d) => { if (!d) return '—'; try { return new Date(d).toLocaleString('en-US', { month: 'short', day: 'numeric', year: 'numeric', hour: '2-digit', minute: '2-digit' }); } catch { return '—'; } };
export const formatDate = (d) => { if (!d) return '—'; try { return new Date(d).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' }); } catch { return '—'; } };
export const formatTime = (d) => { if (!d) return '—'; try { return new Date(d).toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' }); } catch { return '—'; } };
export const formatCurrency = (n, c = 'INR') => { if (n == null) return '—'; return new Intl.NumberFormat('en-IN', { style: 'currency', currency: c, maximumFractionDigits: 0 }).format(n); };
export const timeAgo = (d) => { if (!d) return '—'; const diff = Date.now() - new Date(d).getTime(); const m = Math.floor(diff/60000); const h = Math.floor(diff/3600000); const day = Math.floor(diff/86400000); if (m < 1) return 'just now'; if (m < 60) return `${m}m ago`; if (h < 24) return `${h}h ago`; return `${day}d ago`; };
/** Alias for timeAgo — returns human-readable distance e.g. "3 hours ago" */
export const formatDistanceToNow = timeAgo;
export const getInitials = (name) => { if (!name) return '?'; return name.split(' ').filter(Boolean).slice(0, 2).map(n => n[0].toUpperCase()).join(''); };
export const capitalize = (s) => { if (!s) return ''; return s.charAt(0).toUpperCase() + s.slice(1).toLowerCase(); };
export const truncate = (s, max = 60) => { if (!s) return ''; return s.length > max ? s.slice(0, max) + '…' : s; };
export const statusBadgeClass = (status) => {
  const map = { CONFIRMED: 'badge-confirmed', COMPLETED: 'badge-active', CANCELLED: 'badge-cancelled', PENDING: 'badge-pending', PAID: 'badge-confirmed', UNPAID: 'badge-pending', REFUNDED: 'badge-info', ACTIVE: 'badge-active', INACTIVE: 'badge-pending', SUSPENDED: 'badge-cancelled' };
  return `badge ${map[status?.toUpperCase()] || 'badge-pending'}`;
};
export const handleApiError = (err) => {
  if (!err) return 'An unexpected error occurred';
  if (err.response) {
    const { data, status } = err.response;
    // Server returns { error: '...' } or { message: '...' }
    if (data?.error && typeof data.error === 'string') return data.error;
    if (data?.message && typeof data.message === 'string') return data.message;
    if (typeof data === 'string' && data.length < 200) return data;
    if (status === 400) return 'Invalid request. Please check your details.';
    if (status === 401) return 'Session expired. Please sign in again.';
    if (status === 403) return 'Access denied.';
    if (status === 404) return 'Not found.';
    if (status === 409) return data?.error || 'Conflict error.';
    if (status >= 500) return 'Server error. Please try again in a moment.';
  }
  if (err.request) return 'Network error. Is the server running?';
  return err.message || 'Unexpected error';
};
export const isValidEmail = (e) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(e);
export const isStrongPassword = (p) => p.length >= 8 && /[A-Z]/.test(p) && /[0-9]/.test(p);
export const groupBy = (arr, key) => arr.reduce((acc, item) => { const k = typeof key === 'function' ? key(item) : item[key]; (acc[k] = acc[k] || []).push(item); return acc; }, {});
export const debounce = (fn, delay = 300) => { let t; return (...args) => { clearTimeout(t); t = setTimeout(() => fn(...args), delay); }; };
export const sleep = (ms) => new Promise(r => setTimeout(r, ms));
export const clamp = (val, min, max) => Math.min(Math.max(val, min), max);
