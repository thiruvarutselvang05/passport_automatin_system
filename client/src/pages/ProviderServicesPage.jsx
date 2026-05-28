import React, { useState, useEffect } from 'react';
import BackButton from '../components/common/BackButton';
import api from '../api/axios';
import toast from 'react-hot-toast';

const DURATIONS = [15, 20, 30, 45, 60, 90, 120];
const SERVICE_TYPES = ['Consultation', 'Follow-up', 'Procedure', 'Screening', 'Therapy', 'Vaccination', 'Lab Test', 'Other'];

const ProviderServicesPage = () => {
  const [services, setServices] = useState([]);
  const [consultationFee, setConsultationFee] = useState('');
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState({ name: '', price: '', duration: 30, description: '', type: 'Consultation', isActive: true });
  const set = (k, v) => setForm(f => ({ ...f, [k]: v }));

  useEffect(() => {
    api.get('/provider/services')
      .then(r => { setServices(r.data?.services || r.data || []); setConsultationFee(r.data?.consultationFee || ''); })
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  const resetForm = () => {
    setForm({ name: '', price: '', duration: 30, description: '', type: 'Consultation', isActive: true });
    setEditingId(null);
    setShowForm(false);
  };

  const addOrUpdate = () => {
    if (!form.name.trim()) { toast.error('Service name is required'); return; }
    if (!form.price || isNaN(form.price)) { toast.error('Enter a valid price'); return; }
    if (editingId) {
      setServices(prev => prev.map(s => s.id === editingId ? { ...s, ...form } : s));
      toast.success('Service updated!');
    } else {
      setServices(prev => [...prev, { ...form, id: Date.now().toString(), price: Number(form.price) }]);
      toast.success('Service added!');
    }
    resetForm();
  };

  const startEdit = (s) => {
    setForm({ name: s.name, price: s.price, duration: s.duration || 30, description: s.description || '', type: s.type || 'Consultation', isActive: s.isActive !== false });
    setEditingId(s.id);
    setShowForm(true);
  };

  const toggleActive = (id) => {
    setServices(prev => prev.map(s => s.id === id ? { ...s, isActive: !s.isActive } : s));
  };

  const removeService = (id) => {
    if (!window.confirm('Remove this service?')) return;
    setServices(prev => prev.filter(s => s.id !== id));
    toast.success('Service removed');
  };

  const save = async () => {
    setSaving(true);
    try {
      await api.put('/provider/services', { services, consultationFee: parseFloat(consultationFee) || 0 });
      toast.success('Service menu saved successfully!');
    } catch {
      toast.error('Failed to save. Please try again.');
    } finally { setSaving(false); }
  };

  if (loading) return (
    <div className="page-content" style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', minHeight: 300 }}>
      <BackButton />
      <div className="spinner" />
    </div>
  );

  const activeServices = services.filter(s => s.isActive !== false);

  return (
    <div className="page-content" style={{ width: '100%', padding: '24px 32px', minHeight: 'calc(100vh - 60px)' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 28 }}>
        <div>
          <h1 style={{ margin: '0 0 4px' }}>Service Menu & Pricing 🩺</h1>
          <p style={{ color: 'var(--text-muted)', margin: 0 }}>Define the services you offer with pricing and duration</p>
        </div>
        <button style={{ padding:"10px 22px", background:"linear-gradient(135deg,#10b981,#06b6d4)", border:"none", borderRadius:10, color:"#fff", fontWeight:700, fontSize:13, cursor:"pointer", fontFamily:"inherit", boxShadow:"0 4px 14px #10b98135", transition:"all .2s" }} onClick={() => { resetForm(); setShowForm(true); }}>+ Add Service</button>
      </div>

      {/* Default consultation fee */}
      <div style={{ borderRadius:16, background:"rgba(14,20,32,0.85)", backdropFilter:"blur(16px)", border:"1px solid rgba(255,255,255,0.07)",  padding: 20, marginBottom: 20  }}>
        <h3 style={{ margin: '0 0 14px', fontSize: 15 }}>💰 Default Consultation Fee</h3>
        <div style={{ display: 'flex', gap: 12, alignItems: 'center' }}>
          <div style={{ position: 'relative', flex: 1, maxWidth: 260 }}>
            <span style={{ position: 'absolute', left: 14, top: '50%', transform: 'translateY(-50%)', color: 'var(--text-muted)', fontWeight: 700 }}>₹</span>
            <input
              type="number" min="0"
              style={{ padding:"11px 14px", background:"rgba(8,14,28,0.8)", border:"1px solid rgba(255,255,255,0.1)", borderRadius:10, color:"var(--text)", fontSize:14, outline:"none", fontFamily:"inherit", boxSizing:"border-box", transition:"border-color .2s", paddingLeft: 30 }}
              value={consultationFee}
              onChange={e => setConsultationFee(e.target.value)}
              placeholder="e.g. 500"
            />
          </div>
          <p style={{ color: 'var(--text-muted)', fontSize: 13, margin: 0 }}>Used as default when no specific service is selected</p>
        </div>
      </div>

      {/* Add / Edit form */}
      {showForm && (
        <div style={{ borderRadius:16, background:"rgba(14,20,32,0.85)", backdropFilter:"blur(16px)", padding: 24, marginBottom: 20, border: '1.5px solid #10b981'  }}>
          <h3 style={{ margin: '0 0 18px', fontSize: 16 }}>{editingId ? '✏️ Edit Service' : '➕ New Service'}</h3>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 14 }}>
            <div style={{ marginBottom: 14, gridColumn: '1/-1' }}>
              <label style={{ fontSize:11, fontWeight:700, color:"rgba(255,255,255,0.4)", textTransform:"uppercase", letterSpacing:".8px", display:"block", marginBottom:7 }}>Service Name *</label>
              <input style={{ padding:"11px 14px", background:"rgba(8,14,28,0.8)", border:"1px solid rgba(255,255,255,0.1)", borderRadius:10, color:"var(--text)", fontSize:14, outline:"none", fontFamily:"inherit", boxSizing:"border-box", transition:"border-color .2s" }} value={form.name} onChange={e => set('name', e.target.value)} placeholder="e.g. Initial Consultation, ECG Test, Follow-up Visit" />
            </div>
            <div style={{ marginBottom:14 }}>
              <label style={{ fontSize:11, fontWeight:700, color:"rgba(255,255,255,0.4)", textTransform:"uppercase", letterSpacing:".8px", display:"block", marginBottom:7 }}>Type</label>
              <select style={{ padding:"11px 14px", background:"rgba(8,14,28,0.8)", border:"1px solid rgba(255,255,255,0.1)", borderRadius:10, color:"var(--text)", fontSize:14, outline:"none", fontFamily:"inherit", boxSizing:"border-box", transition:"border-color .2s" }} value={form.type} onChange={e => set('type', e.target.value)}>
                {SERVICE_TYPES.map(t => <option key={t}>{t}</option>)}
              </select>
            </div>
            <div style={{ marginBottom:14 }}>
              <label style={{ fontSize:11, fontWeight:700, color:"rgba(255,255,255,0.4)", textTransform:"uppercase", letterSpacing:".8px", display:"block", marginBottom:7 }}>Price (₹) *</label>
              <input type="number" min="0" style={{ padding:"11px 14px", background:"rgba(8,14,28,0.8)", border:"1px solid rgba(255,255,255,0.1)", borderRadius:10, color:"var(--text)", fontSize:14, outline:"none", fontFamily:"inherit", boxSizing:"border-box", transition:"border-color .2s" }} value={form.price} onChange={e => set('price', e.target.value)} placeholder="500" />
            </div>
            <div style={{ marginBottom:14 }}>
              <label style={{ fontSize:11, fontWeight:700, color:"rgba(255,255,255,0.4)", textTransform:"uppercase", letterSpacing:".8px", display:"block", marginBottom:7 }}>Duration (minutes)</label>
              <select style={{ padding:"11px 14px", background:"rgba(8,14,28,0.8)", border:"1px solid rgba(255,255,255,0.1)", borderRadius:10, color:"var(--text)", fontSize:14, outline:"none", fontFamily:"inherit", boxSizing:"border-box", transition:"border-color .2s" }} value={form.duration} onChange={e => set('duration', Number(e.target.value))}>
                {DURATIONS.map(d => <option key={d} value={d}>{d} min</option>)}
              </select>
            </div>
            <div style={{ marginBottom:14 }}>
              <label style={{ fontSize:11, fontWeight:700, color:"rgba(255,255,255,0.4)", textTransform:"uppercase", letterSpacing:".8px", marginBottom:7, display: 'flex', alignItems: 'center', gap: 8 }}>
                Active
                <button type="button" onClick={() => set('isActive', !form.isActive)}
                  style={{ width: 42, height: 24, borderRadius: 12, background: form.isActive ? '#10b981' : 'rgba(255,255,255,0.07)', border: 'none', cursor: 'pointer', position: 'relative', transition: 'background 0.2s' }}>
                  <span style={{ position: 'absolute', width: 18, height: 18, borderRadius: '50%', background: '#fff', top: 3, left: form.isActive ? 21 : 3, transition: 'left 0.2s' }} />
                </button>
              </label>
            </div>
            <div style={{ marginBottom:14, gridColumn: '1/-1' }}>
              <label style={{ fontSize:11, fontWeight:700, color:"rgba(255,255,255,0.4)", textTransform:"uppercase", letterSpacing:".8px", display:"block", marginBottom:7 }}>Description</label>
              <textarea style={{ padding:"11px 14px", background:"rgba(8,14,28,0.8)", border:"1px solid rgba(255,255,255,0.1)", borderRadius:10, color:"var(--text)", fontSize:14, outline:"none", fontFamily:"inherit", boxSizing:"border-box", transition:"border-color .2s" }} rows={2} value={form.description} onChange={e => set('description', e.target.value)} placeholder="Brief description of this service..." />
            </div>
          </div>
          <div style={{ display: 'flex', gap: 10, marginTop: 4 }}>
            <button style={{ padding:"9px 18px", background:"rgba(255,255,255,0.04)", border:"1px solid rgba(255,255,255,0.1)", borderRadius:10, color:"rgba(255,255,255,0.6)", fontWeight:600, fontSize:13, cursor:"pointer", fontFamily:"inherit", transition:"all .2s" }} onClick={resetForm}>Cancel</button>
            <button style={{ padding:"10px 22px", background:"linear-gradient(135deg,#10b981,#06b6d4)", border:"none", borderRadius:10, color:"#fff", fontWeight:700, fontSize:13, cursor:"pointer", fontFamily:"inherit", boxShadow:"0 4px 14px #10b98135", transition:"all .2s", flex: 1 }} onClick={addOrUpdate}>
              {editingId ? '✓ Update Service' : '+ Add Service'}
            </button>
          </div>
        </div>
      )}

      {/* Services list */}
      {services.length === 0 ? (
        <div style={{ borderRadius:16, background:"rgba(14,20,32,0.85)", backdropFilter:"blur(16px)", border:"1px solid rgba(255,255,255,0.07)",  padding: 48, textAlign: 'center'  }}>
          <div style={{ fontSize: 48, marginBottom: 12 }}>🩺</div>
          <h3>No services yet</h3>
          <p style={{ color: 'var(--text-muted)', marginBottom: 20 }}>Add the services you offer to patients</p>
          <button style={{ padding:"10px 22px", background:"linear-gradient(135deg,#10b981,#06b6d4)", border:"none", borderRadius:10, color:"#fff", fontWeight:700, fontSize:13, cursor:"pointer", fontFamily:"inherit", boxShadow:"0 4px 14px #10b98135", transition:"all .2s" }} onClick={() => setShowForm(true)}>+ Add First Service</button>
        </div>
      ) : (
        <div style={{ borderRadius:16, background:"rgba(14,20,32,0.85)", backdropFilter:"blur(16px)", border:"1px solid rgba(255,255,255,0.07)",  overflow: 'hidden', marginBottom: 20  }}>
          <div style={{ padding: '16px 20px', borderBottom: '1px solid rgba(255,255,255,0.07)', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <h3 style={{ margin: 0, fontSize: 15 }}>Your Services ({services.length})</h3>
            <span style={{ fontSize: 13, color: 'var(--text-muted)' }}>{activeServices.length} active</span>
          </div>
          {services.map((s, idx) => (
            <div key={s.id} style={{
              display: 'flex', alignItems: 'center', gap: 14, padding: '16px 20px',
              borderBottom: idx < services.length - 1 ? '1px solid rgba(255,255,255,0.07)' : 'none',
              opacity: s.isActive !== false ? 1 : 0.5,
              transition: 'opacity 0.2s',
            }}>
              <div style={{ width: 44, height: 44, borderRadius: 12, background: '#10b98115', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 22, flexShrink: 0 }}>
                {s.type === 'Consultation' ? '🩺' : s.type === 'Lab Test' ? '🧪' : s.type === 'Vaccination' ? '💉' : s.type === 'Therapy' ? '🧠' : s.type === 'Screening' ? '🔬' : '📋'}
              </div>
              <div style={{ flex: 1, minWidth: 0 }}>
                <div style={{ fontWeight: 700, fontSize: 15, display: 'flex', alignItems: 'center', gap: 8 }}>
                  {s.name}
                  <span style={{ background: 'rgba(255,255,255,0.04)', color: 'var(--text-muted)', fontSize: 11, padding: '2px 8px', borderRadius: 20, fontWeight: 500 }}>{s.type}</span>
                  {s.isActive === false && <span style={{ background: 'rgba(239,68,68,.1)', color: '#ef4444', fontSize: 11, padding: '2px 8px', borderRadius: 20 }}>Inactive</span>}
                </div>
                <div style={{ display: 'flex', gap: 14, marginTop: 4, fontSize: 13, color: 'var(--text-muted)' }}>
                  <span>⏱ {s.duration || 30} min</span>
                  {s.description && <span>📝 {s.description}</span>}
                </div>
              </div>
              <div style={{ fontWeight: 800, fontSize: 18, color: '#10b981', marginRight: 8 }}>₹{Number(s.price).toLocaleString()}</div>
              <div style={{ display: 'flex', gap: 6 }}>
                <button className="btn btn-sm btn-outline" onClick={() => toggleActive(s.id)} title={s.isActive !== false ? 'Deactivate' : 'Activate'}>
                  {s.isActive !== false ? '⏸' : '▶'}
                </button>
                <button className="btn btn-sm btn-outline" onClick={() => startEdit(s)} title="Edit">✏️</button>
                <button className="btn btn-sm" style={{ background: 'rgba(239,68,68,.1)', color: '#ef4444', border: 'none', borderRadius: 7, cursor: 'pointer', padding: '5px 10px' }} onClick={() => removeService(s.id)} title="Remove">🗑</button>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Summary */}
      {services.length > 0 && (
        <div style={{ borderRadius:16, backdropFilter:"blur(16px)", padding: 16, marginBottom: 20, background: '#10b98115', border: '1px solid rgba(99,102,241,0.2)'  }}>
          <div style={{ display: 'flex', gap: 24, fontSize: 14 }}>
            <div><span style={{ color: 'var(--text-muted)' }}>Services: </span><strong>{services.length}</strong></div>
            <div><span style={{ color: 'var(--text-muted)' }}>Active: </span><strong style={{ color: '#10b981' }}>{activeServices.length}</strong></div>
            <div><span style={{ color: 'var(--text-muted)' }}>Price range: </span><strong>₹{Math.min(...services.map(s => Number(s.price))).toLocaleString()} – ₹{Math.max(...services.map(s => Number(s.price))).toLocaleString()}</strong></div>
          </div>
        </div>
      )}

      <button style={{ background:"linear-gradient(135deg,#10b981,#06b6d4)", border:"none", borderRadius:10, color:"#fff", fontWeight:700, fontSize:13, cursor:"pointer", fontFamily:"inherit", boxShadow:"0 4px 14px #10b98135", transition:"all .2s", width: '100%', padding: '13px 20px' }} onClick={save} disabled={saving}>
        {saving ? <><span className="spinner-sm" /> Saving...</> : '💾 Save Service Menu'}
      </button>
    </div>
  );
};

export default ProviderServicesPage;
