import React, { useState } from 'react';
import BackButton from '../components/common/BackButton';
import { useNavigate } from 'react-router-dom';
import api from '../api/axios';
import { handleApiError } from '../utils/helpers';
import toast from 'react-hot-toast';

const GroupBooking = () => {
  const navigate = useNavigate();
  const [members, setMembers] = useState([{ name: '', phone: '', relation: 'Self' }]);
  const [slotId, setSlotId] = useState('');
  const [notes, setNotes] = useState('');
  const [loading, setLoading] = useState(false);
  const RELATIONS = ['Self','Spouse','Child','Parent','Sibling','Other'];

  const addMember = () => setMembers(m => [...m, { name: '', phone: '', relation: 'Child' }]);
  const updateMember = (i, k, v) => setMembers(m => m.map((x, idx) => idx === i ? { ...x, [k]: v } : x));
  const removeMember = (i) => setMembers(m => m.filter((_, idx) => idx !== i));

  const submit = async () => {
    if (!slotId.trim()) { toast.error('Enter slot ID'); return; }
    if (members.some(m => !m.name)) { toast.error('All members need a name'); return; }
    setLoading(true);
    try {
      await api.post('/appointments/group', { slotId, members, notes });
      toast.success(`${members.length} appointments booked for your group!`);
      navigate('/dashboard/appointments');
    } catch (err) { toast.error(handleApiError(err)); } finally { setLoading(false); }
  };

  return (
    <div className="page-content" style={{ width: '100%', padding: '24px 32px', minHeight: 'calc(100vh - 60px)' }}>
      <BackButton />
      <h1 style={{ margin: '0 0 8px' }}>Group Booking 👨‍👩‍👧‍👦</h1>
      <p style={{ color: 'var(--text-muted)', margin: '0 0 24px' }}>Book appointments for multiple family members at once</p>

      <div style={{ borderRadius:16, background:"rgba(14,20,32,0.85)", backdropFilter:"blur(16px)", border:"1px solid rgba(255,255,255,0.07)",  padding: 24, marginBottom: 20  }}>
        <h3 style={{ margin: '0 0 16px' }}>Slot Selection</h3>
        <div style={{ marginBottom:14 }}>
          <label style={{ fontSize:11, fontWeight:700, color:"rgba(255,255,255,0.4)", textTransform:"uppercase", letterSpacing:".8px", display:"block", marginBottom:7 }}>Slot ID</label>
          <input style={{ padding:"11px 14px", background:"rgba(8,14,28,0.8)", border:"1px solid rgba(255,255,255,0.1)", borderRadius:10, color:"var(--text)", fontSize:14, outline:"none", fontFamily:"inherit", boxSizing:"border-box", transition:"border-color .2s" }} value={slotId} onChange={e => setSlotId(e.target.value)} placeholder="Enter slot ID from provider's schedule" />
          <span style={{ fontSize: 12, color: 'var(--text-muted)', marginTop: 4, display: 'block' }}>💡 You can find the slot ID on the provider's detail page</span>
        </div>
        <div style={{ marginBottom:14 }}>
          <label style={{ fontSize:11, fontWeight:700, color:"rgba(255,255,255,0.4)", textTransform:"uppercase", letterSpacing:".8px", display:"block", marginBottom:7 }}>Group Notes</label>
          <textarea style={{ padding:"11px 14px", background:"rgba(8,14,28,0.8)", border:"1px solid rgba(255,255,255,0.1)", borderRadius:10, color:"var(--text)", fontSize:14, outline:"none", fontFamily:"inherit", boxSizing:"border-box", transition:"border-color .2s" }} rows={2} value={notes} onChange={e => setNotes(e.target.value)} placeholder="Annual family checkup, vaccination visit..." />
        </div>
      </div>

      <div style={{ borderRadius:16, background:"rgba(14,20,32,0.85)", backdropFilter:"blur(16px)", border:"1px solid rgba(255,255,255,0.07)",  padding: 24, marginBottom: 20  }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16 }}>
          <h3 style={{ margin: 0 }}>Group Members ({members.length})</h3>
          {members.length < 8 && <button className="btn btn-sm btn-outline" onClick={addMember}>+ Add Member</button>}
        </div>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
          {members.map((m, i) => (
            <div key={i} style={{ background: 'rgba(255,255,255,0.04)', borderRadius: 10, padding: 16, position: 'relative' }}>
              <div style={{ position: 'absolute', top: 10, left: 16, fontSize: 12, fontWeight: 700, color: '#6366f1' }}>Member {i + 1}</div>
              {i > 0 && <button onClick={() => removeMember(i)} style={{ position: 'absolute', top: 8, right: 8, background: 'none', border: 'none', cursor: 'pointer', fontSize: 16, color: '#ef4444', padding: 4 }}>✕</button>}
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: 10, marginTop: 22 }}>
                <div style={{ marginBottom: 0 }}>
                  <label style={{ fontSize:11, fontWeight:700, color:"rgba(255,255,255,0.4)", textTransform:"uppercase", letterSpacing:".8px", display:"block", marginBottom:7 }}>Full Name</label>
                  <input style={{ padding:"11px 14px", background:"rgba(8,14,28,0.8)", border:"1px solid rgba(255,255,255,0.1)", borderRadius:10, color:"var(--text)", fontSize:14, outline:"none", fontFamily:"inherit", boxSizing:"border-box", transition:"border-color .2s" }} value={m.name} onChange={e => updateMember(i, 'name', e.target.value)} placeholder="Name" />
                </div>
                <div style={{ marginBottom: 0 }}>
                  <label style={{ fontSize:11, fontWeight:700, color:"rgba(255,255,255,0.4)", textTransform:"uppercase", letterSpacing:".8px", display:"block", marginBottom:7 }}>Phone</label>
                  <input style={{ padding:"11px 14px", background:"rgba(8,14,28,0.8)", border:"1px solid rgba(255,255,255,0.1)", borderRadius:10, color:"var(--text)", fontSize:14, outline:"none", fontFamily:"inherit", boxSizing:"border-box", transition:"border-color .2s" }} value={m.phone} onChange={e => updateMember(i, 'phone', e.target.value)} placeholder="+91..." />
                </div>
                <div style={{ marginBottom: 0 }}>
                  <label style={{ fontSize:11, fontWeight:700, color:"rgba(255,255,255,0.4)", textTransform:"uppercase", letterSpacing:".8px", display:"block", marginBottom:7 }}>Relation</label>
                  <select style={{ padding:"11px 14px", background:"rgba(8,14,28,0.8)", border:"1px solid rgba(255,255,255,0.1)", borderRadius:10, color:"var(--text)", fontSize:14, outline:"none", fontFamily:"inherit", boxSizing:"border-box", transition:"border-color .2s" }} value={m.relation} onChange={e => updateMember(i, 'relation', e.target.value)}>
                    {RELATIONS.map(r => <option key={r}>{r}</option>)}
                  </select>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>

      <div style={{ borderRadius:16, backdropFilter:"blur(16px)", padding: 16, marginBottom: 20, background: '#6366f115', border: '1px solid rgba(99,102,241,.2)'  }}>
        <div style={{ fontSize: 14, fontWeight: 600, marginBottom: 4 }}>📊 Booking Summary</div>
        <div style={{ fontSize: 13, color: 'var(--text-muted)' }}>{members.length} member{members.length > 1 ? 's' : ''} · Each gets a separate appointment confirmation and reminder</div>
      </div>

      <button style={{ padding:"10px 22px", background:"linear-gradient(135deg,#6366f1,#a855f7)", border:"none", borderRadius:10, color:"#fff", fontWeight:700, fontSize:13, cursor:"pointer", fontFamily:"inherit", boxShadow:"0 4px 14px #6366f135", transition:"all .2s", width: '100%' }} onClick={submit} disabled={loading}>
        {loading ? 'Booking...' : `✓ Book for ${members.length} Member${members.length > 1 ? 's' : ''}`}
      </button>
    </div>
  );
};
export default GroupBooking;
