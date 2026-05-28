import React, { useState, useEffect } from 'react';
import useDebounce from '../../hooks/useDebounce';

const SearchBar = ({ placeholder = 'Search...', onSearch, suggestions = [], onSelect, accent = '#00d4ff' }) => {
  const [value, setValue]               = useState('');
  const [focused, setFocused]           = useState(false);
  const [showSuggestions, setShowSuggestions] = useState(false);
  const debounced = useDebounce(value, 400);

  useEffect(() => { onSearch?.(debounced); }, [debounced]);

  const hasSuggestions = showSuggestions && suggestions.length > 0;

  return (
    <div style={{ position: 'relative', width: '100%' }}>
      <div style={{
        display: 'flex', alignItems: 'center',
        background: 'rgba(8,14,28,0.85)',
        border: `1px solid ${focused ? accent + '55' : 'rgba(255,255,255,0.1)'}`,
        borderRadius: hasSuggestions ? '12px 12px 0 0' : 12,
        boxShadow: focused ? `0 0 0 3px ${accent}18` : 'none',
        transition: 'all .2s', overflow: 'hidden',
      }}>
        <span style={{ paddingLeft: 14, fontSize: 16, color: focused ? accent : 'rgba(255,255,255,0.3)', transition: 'color .2s', flexShrink: 0, lineHeight: 1 }}>
          🔍
        </span>
        <input
          type="text"
          value={value}
          onChange={e => { setValue(e.target.value); setShowSuggestions(true); }}
          onFocus={() => { setFocused(true); setShowSuggestions(true); }}
          onBlur={() => { setFocused(false); setTimeout(() => setShowSuggestions(false), 180); }}
          placeholder={placeholder}
          style={{ flex: 1, padding: '12px 10px', background: 'transparent', border: 'none', outline: 'none', color: 'var(--text)', fontSize: 14, fontFamily: 'inherit' }}
        />
        {value && (
          <button
            onClick={() => { setValue(''); onSearch?.(''); }}
            style={{ padding: '0 14px 0 4px', background: 'none', border: 'none', cursor: 'pointer', fontSize: 16, color: 'rgba(255,255,255,0.35)', lineHeight: 1, flexShrink: 0, transition: 'color .15s' }}
            onMouseEnter={e => e.currentTarget.style.color = '#ef4444'}
            onMouseLeave={e => e.currentTarget.style.color = 'rgba(255,255,255,0.35)'}>
            ✕
          </button>
        )}
      </div>

      {hasSuggestions && (
        <div style={{ position: 'absolute', top: '100%', left: 0, right: 0, background: 'rgba(6,10,22,0.98)', border: `1px solid ${accent}30`, borderTop: 'none', borderRadius: '0 0 12px 12px', zIndex: 100, maxHeight: 240, overflowY: 'auto', backdropFilter: 'blur(20px)', boxShadow: '0 16px 40px rgba(0,0,0,0.5)' }}>
          {suggestions.map((s, i) => (
            <div
              key={i}
              onMouseDown={() => { setValue(s.label || s); onSelect?.(s); setShowSuggestions(false); }}
              style={{ display: 'flex', alignItems: 'center', gap: 10, padding: '11px 16px', cursor: 'pointer', borderBottom: i < suggestions.length - 1 ? '1px solid rgba(255,255,255,0.04)' : 'none', transition: 'background .15s' }}
              onMouseEnter={e => e.currentTarget.style.background = `${accent}0d`}
              onMouseLeave={e => e.currentTarget.style.background = 'transparent'}>
              {s.icon && <span style={{ fontSize: 16, flexShrink: 0 }}>{s.icon}</span>}
              <span style={{ fontSize: 14, flex: 1, fontWeight: 500 }}>{s.label || s}</span>
              {s.sub && <small style={{ color: 'rgba(255,255,255,0.35)', fontSize: 11 }}>{s.sub}</small>}
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default SearchBar;
