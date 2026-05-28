import React, { createContext, useContext, useState } from 'react';

const LanguageContext = createContext(null);

const translations = {
  en: { dashboard: 'Dashboard', appointments: 'Appointments', book: 'Book', cancel: 'Cancel', save: 'Save', logout: 'Logout' },
  hi: { dashboard: 'डैशबोर्ड', appointments: 'अपॉइंटमेंट', book: 'बुक करें', cancel: 'रद्द करें', save: 'सहेजें', logout: 'लॉगआउट' },
  ta: { dashboard: 'டாஷ்போர்டு', appointments: 'அப்பாய்ன்ட்மென்ட்', book: 'புக் செய்', cancel: 'ரத்து செய்', save: 'சேமி', logout: 'வெளியேறு' },
};

export const LanguageProvider = ({ children }) => {
  const [lang, setLang] = useState(() => localStorage.getItem('lang') || 'en');

  const t = (key) => translations[lang]?.[key] || translations.en[key] || key;

  const changeLanguage = (l) => { setLang(l); localStorage.setItem('lang', l); };

  return (
    <LanguageContext.Provider value={{ lang, t, changeLanguage }}>
      {children}
    </LanguageContext.Provider>
  );
};

export const useLang = () => useContext(LanguageContext);
export default LanguageContext;
