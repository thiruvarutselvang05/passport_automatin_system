export const validateEmail = (v) => !v ? 'Email required' : !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v) ? 'Invalid email' : null;
export const validatePassword = (v) => !v ? 'Password required' : v.length < 8 ? 'Min 8 characters' : !/[A-Z]/.test(v) ? 'Need uppercase letter' : !/[0-9]/.test(v) ? 'Need a number' : null;
export const validateName = (v) => !v ? 'Name required' : v.length < 2 ? 'Too short' : null;
export const validatePhone = (v) => !v ? null : !/^\+?[\d\s\-()]{7,15}$/.test(v) ? 'Invalid phone' : null;
export const validateRequired = (v, label = 'Field') => !v ? `${label} is required` : null;
