import React, { useState, useEffect, useRef } from 'react';
import BackButton from '../components/common/BackButton';
import api from '../api/axios';
import { formatDateTime } from '../utils/helpers';
import toast from 'react-hot-toast';

const TYPES = ['All','Lab Report','Prescription','Scan/X-Ray','Vaccination','Insurance','Other'];
const ICONS = { 'Lab Report':'🧪','Prescription':'💊','Scan/X-Ray':'🩻','Vaccination':'💉','Insurance':'📋','Other':'📄' };

const DocumentVault = () => {
  const [docs, setDocs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState('All');
  const [uploading, setUploading] = useState(false);
  const [form, setForm] = useState({ name: '', type: 'Lab Report', notes: '' });
  const [file, setFile] = useState(null);
  const [showForm, setShowForm] = useState(false);
  const fileRef = useRef();

  useEffect(() => {
    api.get('/documents').then(r => setDocs(r.data || [])).catch(() => {}).finally(() => setLoading(false));
  }, []);

  const upload = async () => {
    if (!form.name) { toast.error('Enter document name'); return; }
    if (!file) { toast.error('Select a file'); return; }
    const fd = new FormData();
    fd.append('file', file);
    fd.append('name', form.name);
    fd.append('type', form.type);
    fd.append('notes', form.notes);
    setUploading(true);
    try {
      const res = await api.post('/documents', fd, { headers: { 'Content-Type': 'multipart/form-data' } });
      setDocs(prev => [res.data, ...prev]);
      setForm({ name: '', type: 'Lab Report', notes: '' }); setFile(null); setShowForm(false);
      toast.success('Document uploaded!');
    } catch { toast.error('Upload failed'); } finally { setUploading(false); }
  };

  const deleteDoc = async (id) => {
    if (!window.confirm('Delete this document?')) return;
    try { await api.delete(`/documents/${id}`); setDocs(prev => prev.filter(d => d.id !== id)); toast.success('Deleted'); }
    catch { toast.error('Delete failed'); }
  };

  const filtered = filter === 'All' ? docs : docs.filter(d => d.type === filter);

  return (
    <div className="page-content" style={{ maxWidth: '100%' }}>
      <BackButton />
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 24 }}>
        <div><h1 style={{ margin: '0 0 4px' }}>Document Vault 🗄️</h1><p style={{ margin: 0, color: 'var(--text-muted)', fontSize: 14 }}>Securely store your medical records</p></div>
        <button style={{ padding:"10px 22px", background:"linear-gradient(135deg,#a855f7,#8b5cf6)", border:"none", borderRadius:10, color:"#fff", fontWeight:700, fontSize:13, cursor:"pointer", fontFamily:"inherit", boxShadow:"0 4px 14px #a855f735", transition:"all .2s" }} onClick={() => setShowForm(v => !v)}>{showForm ? '✕ Close' : '+ Upload'}</button>
      </div>

      {showForm && (
        <div style={{ borderRadius:16, background:"rgba(14,20,32,0.85)", backdropFilter:"blur(16px)", border:"1px solid rgba(255,255,255,0.07)",  padding: 24, marginBottom: 20, borderColor: '#a855f7'  }}>
          <h3 style={{ margin: '0 0 16px' }}>Upload Document</h3>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 14 }}>
            <div style={{ marginBottom:14 }}>
              <label style={{ fontSize:11, fontWeight:700, color:"rgba(255,255,255,0.4)", textTransform:"uppercase", letterSpacing:".8px", display:"block", marginBottom:7 }}>Document Name</label>
              <input style={{ padding:"11px 14px", background:"rgba(8,14,28,0.8)", border:"1px solid rgba(255,255,255,0.1)", borderRadius:10, color:"var(--text)", fontSize:14, outline:"none", fontFamily:"inherit", boxSizing:"border-box", transition:"border-color .2s" }} value={form.name} onChange={e => setForm(f => ({...f, name: e.target.value}))} placeholder="e.g. Blood Test Dec 2024" />
            </div>
            <div style={{ marginBottom:14 }}>
              <label style={{ fontSize:11, fontWeight:700, color:"rgba(255,255,255,0.4)", textTransform:"uppercase", letterSpacing:".8px", display:"block", marginBottom:7 }}>Type</label>
              <select style={{ padding:"11px 14px", background:"rgba(8,14,28,0.8)", border:"1px solid rgba(255,255,255,0.1)", borderRadius:10, color:"var(--text)", fontSize:14, outline:"none", fontFamily:"inherit", boxSizing:"border-box", transition:"border-color .2s" }} value={form.type} onChange={e => setForm(f => ({...f, type: e.target.value}))}>
                {TYPES.filter(t => t !== 'All').map(t => <option key={t}>{t}</option>)}
              </select>
            </div>
          </div>
          <div style={{ marginBottom:14 }}>
            <label style={{ fontSize:11, fontWeight:700, color:"rgba(255,255,255,0.4)", textTransform:"uppercase", letterSpacing:".8px", display:"block", marginBottom:7 }}>Notes (optional)</label>
            <input style={{ padding:"11px 14px", background:"rgba(8,14,28,0.8)", border:"1px solid rgba(255,255,255,0.1)", borderRadius:10, color:"var(--text)", fontSize:14, outline:"none", fontFamily:"inherit", boxSizing:"border-box", transition:"border-color .2s" }} value={form.notes} onChange={e => setForm(f => ({...f, notes: e.target.value}))} placeholder="Add a description..." />
          </div>
          <div style={{ marginBottom:14 }}>
            <label style={{ fontSize:11, fontWeight:700, color:"rgba(255,255,255,0.4)", textTransform:"uppercase", letterSpacing:".8px", display:"block", marginBottom:7 }}>File (PDF, JPG, PNG)</label>
            <div
              onClick={() => fileRef.current?.click()}
              style={{ border: '2px dashed rgba(255,255,255,0.07)', borderRadius: 10, padding: 24, textAlign: 'center', cursor: 'pointer', transition: 'border-color .2s' }}
              onDragOver={e => { e.preventDefault(); e.currentTarget.style.borderColor = '#a855f7'; }}
              onDragLeave={e => { e.currentTarget.style.borderColor = 'rgba(255,255,255,0.07)'; }}
              onDrop={e => { e.preventDefault(); const f = e.dataTransfer.files[0]; if (f) setFile(f); e.currentTarget.style.borderColor = 'rgba(255,255,255,0.07)'; }}>
              {file ? <><div style={{ fontSize: 32, marginBottom: 6 }}>📎</div><div style={{ fontWeight: 600 }}>{file.name}</div><div style={{ fontSize: 12, color: 'var(--text-muted)' }}>{(file.size/1024).toFixed(1)} KB</div></>
                : <><div style={{ fontSize: 32, marginBottom: 6 }}>☁️</div><div style={{ color: 'var(--text-muted)', fontSize: 14 }}>Drag & drop or click to browse</div></>}
            </div>
            <input ref={fileRef} type="file" accept=".pdf,.jpg,.jpeg,.png" style={{ display: 'none' }} onChange={e => setFile(e.target.files[0])} />
          </div>
          <div style={{ display: 'flex', gap: 10 }}>
            <button style={{ padding:"9px 18px", background:"rgba(255,255,255,0.04)", border:"1px solid rgba(255,255,255,0.1)", borderRadius:10, color:"rgba(255,255,255,0.6)", fontWeight:600, fontSize:13, cursor:"pointer", fontFamily:"inherit", transition:"all .2s" }} onClick={() => setShowForm(false)}>Cancel</button>
            <button style={{ padding:"10px 22px", background:"linear-gradient(135deg,#a855f7,#8b5cf6)", border:"none", borderRadius:10, color:"#fff", fontWeight:700, fontSize:13, cursor:"pointer", fontFamily:"inherit", boxShadow:"0 4px 14px #a855f735", transition:"all .2s" }} onClick={upload} disabled={uploading}>{uploading ? 'Uploading...' : '⬆ Upload'}</button>
          </div>
        </div>
      )}

      <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap', marginBottom: 20 }}>
        {TYPES.map(t => (
          <button key={t} onClick={() => setFilter(t)} style={{ padding: '6px 14px', borderRadius: 20, border: '1.5px solid', borderColor: filter === t ? '#a855f7' : 'rgba(255,255,255,0.07)', background: filter === t ? '#a855f715' : 'transparent', color: filter === t ? '#a855f7' : 'var(--text-muted)', cursor: 'pointer', fontSize: 13, fontWeight: filter === t ? 600 : 400 }}>
            {t !== 'All' && ICONS[t]} {t}
          </button>
        ))}
      </div>

      {loading ? <p style={{ color: 'var(--text-muted)' }}>Loading...</p> : filtered.length === 0 ? (
        <div style={{ borderRadius:16, background:"rgba(14,20,32,0.85)", backdropFilter:"blur(16px)", border:"1px solid rgba(255,255,255,0.07)",  padding: 48, textAlign: 'center'  }}>
          <div style={{ fontSize: 52, marginBottom: 12 }}>🗄️</div>
          <h3>No documents yet</h3>
          <p style={{ color: 'var(--text-muted)' }}>Upload your medical records to keep them safe and accessible</p>
        </div>
      ) : (
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(300px, 1fr))', gap: 14 }}>
          {filtered.map(d => (
            <div key={d.id} style={{ borderRadius:16, background:"rgba(14,20,32,0.85)", backdropFilter:"blur(16px)", border:"1px solid rgba(255,255,255,0.07)",  padding: 18, display: 'flex', gap: 14, alignItems: 'flex-start'  }}>
              <div style={{ fontSize: 36, flexShrink: 0 }}>{ICONS[d.type] || '📄'}</div>
              <div style={{ flex: 1, minWidth: 0 }}>
                <div style={{ fontWeight: 600, marginBottom: 3, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{d.name}</div>
                <div style={{ fontSize: 12, color: '#a855f7', marginBottom: 4, fontWeight: 500 }}>{d.type}</div>
                {d.notes && <div style={{ fontSize: 12, color: 'var(--text-muted)', marginBottom: 4 }}>{d.notes}</div>}
                <div style={{ fontSize: 11, color: 'var(--text-muted)' }}>Uploaded {formatDateTime(d.createdAt)}</div>
              </div>
              <div style={{ display: 'flex', gap: 4, flexShrink: 0 }}>
                {d.url && <a href={d.url} target="_blank" rel="noopener noreferrer" className="btn btn-sm btn-outline" style={{ fontSize: 12 }}>👁 View</a>}
                <button className="btn btn-sm" onClick={() => deleteDoc(d.id)} style={{ background: 'rgba(239,68,68,.12)', color: '#ef4444', border: 'none', borderRadius: 7, cursor: 'pointer', fontSize: 12 }}>🗑</button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};
export default DocumentVault;
