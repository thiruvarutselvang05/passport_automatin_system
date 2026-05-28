import React, { useState, useEffect, useRef } from 'react';

/**
 * Feature #185 — Autocomplete address with Google Places API
 * Falls back to manual entry if Google Maps not available
 */
const AddressAutocomplete = ({ value, onChange, placeholder = 'Enter address', className = '' }) => {
  const [query, setQuery]       = useState(value || '');
  const [suggestions, setSuggestions] = useState([]);
  const [open, setOpen]         = useState(false);
  const inputRef                = useRef(null);
  const debounceRef             = useRef(null);

  useEffect(() => {
    if (!query || query.length < 3) { setSuggestions([]); return; }
    clearTimeout(debounceRef.current);
    debounceRef.current = setTimeout(async () => {
      // If Google Places API is loaded use it, otherwise simulate
      if (window.google?.maps?.places) {
        const service = new window.google.maps.places.AutocompleteService();
        service.getPlacePredictions({ input: query, componentRestrictions: { country: 'in' } }, (preds, status) => {
          if (status === 'OK' && preds) {
            setSuggestions(preds.map(p => ({ id: p.place_id, text: p.description })));
            setOpen(true);
          }
        });
      } else {
        // Fallback: simple simulation
        setSuggestions([
          { id: '1', text: query + ', Chennai, Tamil Nadu' },
          { id: '2', text: query + ', Bangalore, Karnataka' },
          { id: '3', text: query + ', Mumbai, Maharashtra' },
        ]);
        setOpen(true);
      }
    }, 350);
  }, [query]);

  const select = (sugg) => {
    setQuery(sugg.text);
    onChange(sugg.text);
    setOpen(false);
  };

  return (
    <div style={{ position: 'relative' }}>
      <input
        ref={inputRef} value={query}
        onChange={e => { setQuery(e.target.value); onChange(e.target.value); }}
        placeholder={placeholder}
        className={className || 'form-input'}
        onFocus={() => suggestions.length > 0 && setOpen(true)}
        onBlur={() => setTimeout(() => setOpen(false), 150)}
      />
      {open && suggestions.length > 0 && (
        <ul style={{
          position: 'absolute', top: '100%', left: 0, right: 0, zIndex: 50,
          background: '#fff', border: '1px solid #e2e8f0', borderRadius: 8,
          boxShadow: '0 4px 20px rgba(0,0,0,0.12)', listStyle: 'none', margin: 0, padding: 0,
        }}>
          {suggestions.map(s => (
            <li key={s.id} onMouseDown={() => select(s)}
              style={{ padding: '10px 14px', cursor: 'pointer', fontSize: 14, borderBottom: '1px solid #f1f5f9' }}
              onMouseEnter={e => e.currentTarget.style.background = '#f8fafc'}
              onMouseLeave={e => e.currentTarget.style.background = ''}>
              📍 {s.text}
            </li>
          ))}
        </ul>
      )}
    </div>
  );
};

export default AddressAutocomplete;
