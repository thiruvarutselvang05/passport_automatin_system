const translations = {
  en: { welcome: 'Welcome', book: 'Book Appointment', cancel: 'Cancel', save: 'Save Changes', logout: 'Logout', dashboard: 'Dashboard', appointments: 'Appointments', providers: 'Providers', payments: 'Payments', notifications: 'Notifications', profile: 'Profile', settings: 'Settings', analytics: 'Analytics' },
  hi: { welcome: 'स्वागत है', book: 'अपॉइंटमेंट बुक करें', cancel: 'रद्द करें', save: 'बदलाव सहेजें', logout: 'लॉगआउट' },
  ta: { welcome: 'வணக்கம்', book: 'அப்பாய்ன்ட்மென்ட் புக்', cancel: 'ரத்து', save: 'சேமி', logout: 'வெளியேறு' },
};
export const t = (key, lang = 'en') => translations[lang]?.[key] || translations.en[key] || key;
export default translations;
