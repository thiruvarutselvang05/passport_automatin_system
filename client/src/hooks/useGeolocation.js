import { useState } from 'react';
const useGeolocation = () => {
  const [location, setLocation] = useState(null);
  const [error, setError] = useState(null);
  const getLocation = () => {
    if (!navigator.geolocation) { setError('Not supported'); return; }
    navigator.geolocation.getCurrentPosition(
      pos => setLocation({ lat: pos.coords.latitude, lng: pos.coords.longitude }),
      err => setError(err.message)
    );
  };
  return { location, error, getLocation };
};
export default useGeolocation;
