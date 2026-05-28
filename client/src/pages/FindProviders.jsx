import React, { useState, useEffect } from 'react';
import BackButton from '../components/common/BackButton';
import api from '../api/axios';
import ProviderCard from '../components/user/ProviderCard';
import MapView from '../components/common/MapView';
import SkeletonLoader from '../components/common/SkeletonLoader';
import useDebounce from '../hooks/useDebounce';

const SPECS = ['All', 'Cardiology', 'Dermatology', 'General', 'Neurology', 'Orthopedics', 'Pediatrics', 'Psychiatry', 'ENT', 'Ophthalmology'];
const SPEC_ICONS = { All: '🏥', Cardiology: '❤️', Dermatology: '🧴', General: '🩺', Neurology: '🧠', Orthopedics: '🦴', Pediatrics: '👶', Psychiatry: '💆', ENT: '👂', Ophthalmology: '👁️' };

const FindProviders = () => {
  const [providers, setProviders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [spec, setSpec] = useState('All');
  const [sort, setSort] = useState('rating');
  const [view, setView] = useState('grid');
  const dSearch = useDebounce(search, 400);

  useEffect(() => {
    setLoading(true);
    const params = new URLSearchParams();
    if (dSearch) params.set('search', dSearch);
    if (spec && spec !== 'All') params.set('specialization', spec);
    params.set('sort', sort);
    api.get(`/providers?${params}`)
      .then(r => setProviders(r.data?.content || r.data || []))
      .catch(() => setProviders([]))
      .finally(() => setLoading(false));
  }, [dSearch, spec, sort]);

  return (
    <div className="page-content">
      <BackButton />
      {/* Header */}
      <div style={{ marginBottom: 28 }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 12, marginBottom: 6 }}>
          <div style={{ width: 4, height: 26, background: 'linear-gradient(to bottom,#00d4ff,#6366f1)', borderRadius: 2, boxShadow: '0 0 10px rgba(0,212,255,0.5)' }} />
          <h1 style={{ margin: 0, fontSize: 'clamp(1.3rem,2.5vw,1.8rem)', fontWeight: 800 }}>Find Healthcare Providers</h1>
        </div>
        <p style={{ color: 'var(--text-muted)', margin: '0 0 0 16px', fontSize: 14 }}>
          Discover qualified doctors across all specializations
          {!loading && <span style={{ marginLeft: 8, color: '#00d4ff', fontWeight: 600 }}>— {providers.length} found</span>}
        </p>
      </div>

      {/* Search bar */}
      <div style={{ position: 'relative', marginBottom: 20 }}>
        <div style={{ position: 'absolute', left: 16, top: '50%', transform: 'translateY(-50%)', fontSize: 18, pointerEvents: 'none', zIndex: 1 }}>🔍</div>
        <input
          type="text" value={search} onChange={e => setSearch(e.target.value)}
          placeholder="Search by doctor name, specialization, location..."
          style={{ width: '100%', padding: '14px 16px 14px 48px', background: 'rgba(14,20,32,0.85)', border: '1px solid rgba(0,212,255,0.15)', borderRadius: 14, color: 'var(--text)', fontSize: 15, outline: 'none', transition: 'border-color .2s, box-shadow .2s', backdropFilter: 'blur(12px)', fontFamily: 'inherit', boxSizing: 'border-box' }}
          onFocus={e => { e.target.style.borderColor = 'rgba(0,212,255,0.5)'; e.target.style.boxShadow = '0 0 0 3px rgba(0,212,255,0.1)'; }}
          onBlur={e => { e.target.style.borderColor = 'rgba(0,212,255,0.15)'; e.target.style.boxShadow = 'none'; }}
        />
        {search && (
          <button onClick={() => setSearch('')}
            style={{ position: 'absolute', right: 14, top: '50%', transform: 'translateY(-50%)', background: 'rgba(255,255,255,0.08)', border: 'none', borderRadius: '50%', width: 24, height: 24, cursor: 'pointer', color: 'var(--text-muted)', fontSize: 12, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
            ✕
          </button>
        )}
      </div>

      {/* Filters row */}
      <div style={{ display: 'flex', gap: 12, marginBottom: 20, flexWrap: 'wrap', alignItems: 'center' }}>
        {/* Sort */}
        <select value={sort} onChange={e => setSort(e.target.value)}
          style={{ padding: '9px 14px', background: 'rgba(14,20,32,0.85)', border: '1px solid rgba(255,255,255,0.1)', borderRadius: 10, color: 'var(--text)', fontSize: 13, fontFamily: 'inherit', cursor: 'pointer', outline: 'none' }}>
          <option value="rating">⭐ By Rating</option>
          <option value="price">💰 By Price</option>
          <option value="name">🔤 By Name</option>
          <option value="experience">🏅 By Experience</option>
        </select>

        {/* View toggle */}
        <div style={{ display: 'flex', background: 'rgba(14,20,32,0.85)', border: '1px solid rgba(255,255,255,0.08)', borderRadius: 10, overflow: 'hidden' }}>
          {[['grid', '⊞ Grid'], ['list', '☰ List'], ['map', '🗺 Map']].map(([v, label]) => (
            <button key={v} onClick={() => setView(v)}
              style={{ padding: '9px 14px', background: view === v ? 'rgba(0,212,255,0.12)' : 'transparent', color: view === v ? '#00d4ff' : 'rgba(255,255,255,0.45)', border: 'none', cursor: 'pointer', fontSize: 13, fontWeight: view === v ? 700 : 500, fontFamily: 'inherit', transition: 'all .2s', borderRight: v !== 'map' ? '1px solid rgba(255,255,255,0.06)' : 'none' }}>
              {label}
            </button>
          ))}
        </div>
      </div>

      {/* Specialty chips */}
      <div style={{ display: 'flex', gap: 8, marginBottom: 24, flexWrap: 'wrap' }}>
        {SPECS.map(s => (
          <button key={s} onClick={() => setSpec(s)}
            style={{ padding: '7px 16px', borderRadius: 24, border: '1px solid ' + (spec === s ? 'rgba(0,212,255,0.5)' : 'rgba(255,255,255,0.08)'), background: spec === s ? 'rgba(0,212,255,0.12)' : 'rgba(14,20,32,0.6)', color: spec === s ? '#00d4ff' : 'rgba(255,255,255,0.5)', fontSize: 13, fontWeight: spec === s ? 700 : 500, cursor: 'pointer', transition: 'all .2s', display: 'flex', alignItems: 'center', gap: 5, fontFamily: 'inherit', boxShadow: spec === s ? '0 0 12px rgba(0,212,255,0.15)' : 'none' }}>
            <span>{SPEC_ICONS[s] || '🏥'}</span> {s}
          </button>
        ))}
      </div>

      {/* Results */}
      {loading ? (
        <SkeletonLoader count={6} />
      ) : view === 'map' ? (
        <MapView providers={providers} />
      ) : providers.length === 0 ? (
        <div style={{ padding: '60px 24px', textAlign: 'center', borderRadius: 18, background: 'rgba(14,20,32,0.85)', border: '1px solid rgba(255,255,255,0.06)' }}>
          <div style={{ fontSize: 52, marginBottom: 16, filter: 'drop-shadow(0 0 12px rgba(0,212,255,0.3))' }}>🔍</div>
          <h3 style={{ margin: '0 0 10px', fontSize: 18, fontWeight: 700 }}>No providers found</h3>
          <p style={{ color: 'var(--text-muted)', margin: 0, fontSize: 14 }}>Try adjusting your search or filters</p>
          <button onClick={() => { setSearch(''); setSpec('All'); }}
            style={{ marginTop: 20, padding: '10px 24px', background: 'linear-gradient(135deg,#00d4ff,#6366f1)', border: 'none', borderRadius: 10, color: '#fff', fontWeight: 700, fontSize: 14, cursor: 'pointer' }}>
            Clear Filters
          </button>
        </div>
      ) : (
        <div style={{ display: 'grid', gridTemplateColumns: view === 'list' ? '1fr' : 'repeat(auto-fill, minmax(340px, 1fr))', gap: 20, padding: '0 4px' }}>
          {providers.map(p => <ProviderCard key={p.id} provider={p} />)}
        </div>
      )}
    </div>
  );
};

export default FindProviders;
