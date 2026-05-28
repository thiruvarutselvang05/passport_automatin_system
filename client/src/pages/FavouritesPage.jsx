import api from '../api/axios';
import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import toast from 'react-hot-toast';

const FAVOURITES = [
  { id: 1, name: 'Dr. Sarah Johnson', specialty: 'Cardiologist', avatar: '👩‍⚕️', rating: 4.9, reviews: 214, price: 1200, location: 'Downtown Medical Center', nextSlot: 'Tomorrow, 10:00 AM', online: true, visitCount: 8, lastVisit: '2026-01-15' },
  { id: 2, name: 'Dr. Michael Chen', specialty: 'Dermatologist', avatar: '👨‍⚕️', rating: 4.7, reviews: 156, price: 900, location: 'Skin Care Clinic', nextSlot: 'Mar 15, 2:30 PM', online: false, visitCount: 3, lastVisit: '2025-12-20' },
  { id: 3, name: 'Dr. Emily Davis', specialty: 'Neurologist', avatar: '👩‍⚕️', rating: 4.8, reviews: 189, price: 1500, location: 'Neuro Wellness Center', nextSlot: 'Mar 18, 9:00 AM', online: true, visitCount: 5, lastVisit: '2026-02-01' },
];

const FavouritesPage = () => {

  // Feature #111 — Real API calls for favourites
  React.useEffect(() => {
    api.get('/favourites').then(r => setFavourites(r.data || [])).catch(() => {});
  }, []);

  const navigate = useNavigate();
  const [favourites, setFavourites] = useState(FAVOURITES);
  const [sortBy, setSortBy] = useState('rating');

  const remove = (id) => {
    setFavourites(f => f.filter(x => x.id !== id));
    toast('Removed from favourites', { icon: '💔' });
  };

  const sorted = [...favourites].sort((a, b) => {
    if (sortBy === 'rating') return b.rating - a.rating;
    if (sortBy === 'price') return a.price - b.price;
    if (sortBy === 'visits') return b.visitCount - a.visitCount;
    return 0;
  });

  return (
    <div className="page-content page-enter">
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 28 }}>
        <div>
          <h2 style={{ margin: '0 0 4px' }}>❤️ Favourite Providers</h2>
          <p style={{ color: 'var(--text-muted)', margin: 0 }}>{favourites.length} saved providers</p>
        </div>
        <div style={{ display: 'flex', gap: 8, alignItems: 'center' }}>
          <span style={{ fontSize: 13, color: 'var(--text-muted)' }}>Sort:</span>
          {['rating', 'price', 'visits'].map(s => (
            <button key={s} onClick={() => setSortBy(s)} className={`btn btn-sm ${sortBy === s ? 'btn-primary' : 'btn-outline'}`} style={{ textTransform: 'capitalize' }}>{s}</button>
          ))}
        </div>
      </div>

      {favourites.length === 0 ? (
        <div style={{ borderRadius:16, background:"rgba(14,20,32,0.85)", backdropFilter:"blur(16px)", border:"1px solid rgba(255,255,255,0.07)",  padding: 48, textAlign: 'center', color: 'var(--text-muted)'  }}>
          <div style={{ fontSize: 48, marginBottom: 12 }}>💔</div>
          <h3>No favourites yet</h3>
          <p>Browse providers and click the ❤️ to add them here.</p>
          <button style={{ padding:"10px 22px", background:"linear-gradient(135deg,#ec4899,#f43f5e)", border:"none", borderRadius:10, color:"#fff", fontWeight:700, fontSize:13, cursor:"pointer", fontFamily:"inherit", boxShadow:"0 4px 14px #ec489935", transition:"all .2s" }} onClick={() => navigate('/dashboard/find')}>Find Providers</button>
        </div>
      ) : (
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill,minmax(320px,1fr))', gap: 18 }}>
          {sorted.map(p => (
            <div key={p.id} style={{ borderRadius:16, background:"rgba(14,20,32,0.85)", backdropFilter:"blur(16px)", border:"1px solid rgba(255,255,255,0.07)",  padding: 22, position: 'relative', overflow: 'hidden'  }}>
              {/* Favourite ribbon */}
              <div style={{ position: 'absolute', top: 14, right: 14 }}>
                <button onClick={() => remove(p.id)} title="Remove from favourites" style={{ background: 'rgba(239,68,68,0.1)', border: 'none', borderRadius: 8, padding: '4px 8px', cursor: 'pointer', fontSize: 16 }}>❤️</button>
              </div>

              {/* Provider info */}
              <div style={{ display: 'flex', gap: 14, marginBottom: 14 }}>
                <div style={{ width: 56, height: 56, borderRadius: 14, background: 'rgba(255,255,255,0.04)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 28, position: 'relative', flexShrink: 0 }}>
                  {p.avatar}
                  {p.online && <div style={{ position: 'absolute', bottom: 2, right: 2, width: 12, height: 12, borderRadius: '50%', background: '#10b981', border: '2px solid rgba(14,20,32,0.85)' }} />}
                </div>
                <div style={{ paddingRight: 30 }}>
                  <div style={{ fontWeight: 700, fontSize: 16 }}>{p.name}</div>
                  <div style={{ fontSize: 13, color: '#ec4899', fontWeight: 600 }}>{p.specialty}</div>
                  <div style={{ fontSize: 12, color: 'var(--text-muted)' }}>📍 {p.location}</div>
                </div>
              </div>

              {/* Stats row */}
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3,1fr)', gap: 8, marginBottom: 14 }}>
                {[
                  { icon: '⭐', val: p.rating, label: `${p.reviews} reviews` },
                  { icon: '💰', val: `₹${p.price}`, label: 'per visit' },
                  { icon: '🩺', val: p.visitCount, label: 'visits' },
                ].map(s => (
                  <div key={s.label} style={{ background: 'rgba(255,255,255,0.04)', borderRadius: 10, padding: '8px', textAlign: 'center' }}>
                    <div style={{ fontWeight: 700, fontSize: 15 }}>{s.icon} {s.val}</div>
                    <div style={{ fontSize: 11, color: 'var(--text-muted)' }}>{s.label}</div>
                  </div>
                ))}
              </div>

              {/* Next slot */}
              <div style={{ background: '#ec489915', borderRadius: 10, padding: '8px 12px', marginBottom: 14, display: 'flex', alignItems: 'center', gap: 8 }}>
                <span>📅</span>
                <span style={{ fontSize: 13, fontWeight: 600, color: '#ec4899' }}>Next: {p.nextSlot}</span>
              </div>

              {/* Actions */}
              <div style={{ display: 'flex', gap: 8 }}>
                <button style={{ padding:"10px 22px", background:"linear-gradient(135deg,#ec4899,#f43f5e)", border:"none", borderRadius:10, color:"#fff", fontWeight:700, fontSize:13, cursor:"pointer", fontFamily:"inherit", boxShadow:"0 4px 14px #ec489935", transition:"all .2s", flex: 1 }} onClick={() => toast(`Booking with ${p.name}...`)}>Book Now</button>
                <button className="btn btn-outline btn-sm" onClick={() => toast(`Opening ${p.name}'s profile...`)}>Profile</button>
                <button className="btn btn-outline btn-sm" onClick={() => toast('Opening chat...')}>💬</button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};
export default FavouritesPage;
