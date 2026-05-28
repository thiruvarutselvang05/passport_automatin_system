import React, { useState, useEffect } from 'react';
import BackButton from '../components/common/BackButton';
import api from '../api/axios';
import SlotCard from '../components/provider/SlotCard';
import SkeletonLoader from '../components/common/SkeletonLoader';
import { handleApiError } from '../utils/helpers';
import toast from 'react-hot-toast';


const ProviderSlots = () => {

  const [slots, setSlots]       = useState([]);
  const [loading, setLoading]   = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [creating, setCreating] = useState(false);
  const [tab, setTab]           = useState('single');

  const [form, setForm] = useState({
    startTime: '', endTime: '', capacity: 1, price: '', duration: 30
  });
  const [bulkForm, setBulkForm] = useState({
    startDate: '', endDate: '',
    startHour: '09:00', endHour: '17:00',
    duration: 30, capacity: 1, price: '',
    daysOfWeek: [1, 2, 3, 4, 5]
  });

  const set     = (k, v) => setForm(f     => ({ ...f, [k]: v }));
  const setBulk = (k, v) => setBulkForm(f => ({ ...f, [k]: v }));

  // Load provider own slots
  useEffect(() => {
    api.get('/provider/slots')
      .then(r => {
        const data = r.data;
        setSlots(Array.isArray(data) ? data : (data?.content || []));
      })
      .catch(err => {
        console.error('Failed to load slots:', err);
        toast.error('Could not load your slots');
      })
      .finally(() => setLoading(false));
  }, []);

  const toISO = (dt) => dt ? (dt.length === 16 ? dt + ':00' : dt) : '';

  const create = async () => {
    if (!form.startTime || !form.endTime) { toast.error('Please set start and end time'); return; }
    if (new Date(form.startTime) >= new Date(form.endTime)) { toast.error('End time must be after start time'); return; }
    setCreating(true);
    try {
      const payload = {
        startTime:       toISO(form.startTime),
        endTime:         toISO(form.endTime),
        durationMinutes: Number(form.duration) || 30,
        capacity:        Number(form.capacity) || 1,
        price:           Number(form.price)    || 0,
        visibility:      'PUBLIC',
      };
      const res = await api.post('/provider/slots', payload);
      setSlots(prev => [res.data, ...prev]);
      toast.success('Slot created and visible to patients!');
      setShowForm(false);
      setForm({ startTime: '', endTime: '', capacity: 1, price: '', duration: 30 });
    } catch (err) { toast.error(handleApiError(err)); }
    finally { setCreating(false); }
  };

  // Convert Date to local ISO string (avoids UTC timezone shift)
  const toLocalISO = (d) => {
    const pad = (n) => String(n).padStart(2, '0');
    return d.getFullYear() + '-' + pad(d.getMonth()+1) + '-' + pad(d.getDate()) +
           'T' + pad(d.getHours()) + ':' + pad(d.getMinutes()) + ':' + pad(d.getSeconds());
  };

  const createBulk = async () => {
    if (!bulkForm.startDate || !bulkForm.endDate) { toast.error('Select a date range'); return; }
    if (!bulkForm.daysOfWeek.length) { toast.error('Select at least one day'); return; }
    if (bulkForm.startHour >= bulkForm.endHour) { toast.error('End hour must be after start hour'); return; }
    setCreating(true);
    try {
      const slotsToCreate = [];
      const cursor   = new Date(bulkForm.startDate + 'T00:00:00');
      const rangeEnd = new Date(bulkForm.endDate   + 'T00:00:00');
      const durMs    = (Number(bulkForm.duration) || 30) * 60 * 1000;

      while (cursor <= rangeEnd) {
        if (bulkForm.daysOfWeek.includes(cursor.getDay())) {
          const [sh, sm] = bulkForm.startHour.split(':').map(Number);
          const [eh, em] = bulkForm.endHour.split(':').map(Number);
          let slotStart = new Date(cursor); slotStart.setHours(sh, sm, 0, 0);
          const dayEnd  = new Date(cursor); dayEnd.setHours(eh, em, 0, 0);
          while (slotStart.getTime() + durMs <= dayEnd.getTime()) {
            const slotEnd = new Date(slotStart.getTime() + durMs);
            slotsToCreate.push({
              startTime:       toLocalISO(slotStart),
              endTime:         toLocalISO(slotEnd),
              durationMinutes: Number(bulkForm.duration) || 30,
              capacity:        Number(bulkForm.capacity) || 1,
              price:           Number(bulkForm.price)    || 0,
              visibility:      'PUBLIC',
            });
            slotStart = slotEnd;
          }
        }
        cursor.setDate(cursor.getDate() + 1);
      }

      if (!slotsToCreate.length) { toast.error('No slots generated — check date range and hours'); setCreating(false); return; }

      const created = [];
      const failed  = [];
      for (const slotPayload of slotsToCreate) {
        try {
          const res = await api.post('/provider/slots', slotPayload);
          created.push(res.data);
        } catch (e) {
          const errMsg = e.response?.data?.message || e.response?.data?.error || e.message;
          console.error('[ProviderSlots] Bulk slot error:', errMsg, slotPayload);
          failed.push({ ...slotPayload, error: errMsg });
        }
      }

      if (created.length > 0) {
        setSlots(prev => [...created, ...prev]);
        toast.success(`${created.length} slot${created.length !== 1 ? 's' : ''} created and visible to patients!`);
        if (failed.length > 0) toast.error(`${failed.length} slot(s) skipped — overlapping existing slots`);
        setShowForm(false);
      } else {
        const firstError = failed[0]?.error || 'unknown error';
        toast.error(`No slots created — ${firstError}`);
        console.error('[ProviderSlots] All bulk slots failed. First error:', firstError);
      }
    } catch (err) { toast.error(handleApiError(err)); }
    finally { setCreating(false); }
  };

  const deleteSlot = async (id) => {
    if (!window.confirm('Delete this slot?')) return;
    try {
      await api.delete(`/provider/slots/${id}`);
      setSlots(prev => prev.filter(s => s.id !== id));
      toast.success('Slot deleted');
    } catch (err) { toast.error(handleApiError(err)); }
  };

  const cloneSlot = async (slot) => {
    try {
      const start = new Date(slot.startTime); start.setDate(start.getDate() + 7);
      const end   = new Date(slot.endTime);   end.setDate(end.getDate() + 7);
      const res = await api.post('/provider/slots', {
        startTime:       toLocalISO(start),
        endTime:         toLocalISO(end),
        durationMinutes: slot.durationMinutes || 30,
        capacity:        slot.capacity        || 1,
        price:           slot.price           || 0,
        visibility:      'PUBLIC',
      });
      setSlots(prev => [res.data, ...prev]);
      toast.success('Slot cloned to next week!');
    } catch (err) { toast.error(handleApiError(err)); }
  };

  const DAYS      = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
  const toggleDay = (d) => setBulkForm(f => ({
    ...f,
    daysOfWeek: f.daysOfWeek.includes(d) ? f.daysOfWeek.filter(x => x !== d) : [...f.daysOfWeek, d]
  }));

  const minDateTime = new Date(Date.now() + 5 * 60000).toISOString().slice(0, 16);
  const today       = new Date().toISOString().slice(0, 10);

  // Live preview count for bulk
  const previewCount = (() => {
    if (!bulkForm.startDate || !bulkForm.endDate || !bulkForm.daysOfWeek.length) return 0;
    const [sh, sm] = bulkForm.startHour.split(':').map(Number);
    const [eh, em] = bulkForm.endHour.split(':').map(Number);
    if (sh * 60 + sm >= eh * 60 + em) return 0;
    const slotsPerDay = Math.floor(((eh * 60 + em) - (sh * 60 + sm)) / (Number(bulkForm.duration) || 30));
    const c = new Date(bulkForm.startDate + 'T00:00:00');
    const e = new Date(bulkForm.endDate   + 'T00:00:00');
    let count = 0;
    while (c <= e) { if (bulkForm.daysOfWeek.includes(c.getDay())) count += slotsPerDay; c.setDate(c.getDate() + 1); }
    return count;
  })();

  return (
    <div className="page-content">
      <BackButton />
      

      <div className="page-header">
        <div>
          <div style={{ display: 'flex', alignItems: 'center', gap: 12, marginBottom: 6 }}>
            <div style={{ width: 4, height: 26, background: 'linear-gradient(to bottom,#10b981,#06b6d4)', borderRadius: 2, boxShadow: '0 0 10px rgba(16,185,129,0.5)' }} />
            <h1 style={{ margin: 0, fontSize: 'clamp(1.3rem,2.5vw,1.8rem)', fontWeight: 800 }}>Manage Slots</h1>
          </div>
          <p style={{ color: 'var(--text-muted)', margin: '0 0 0 16px', fontSize: 14 }}>
            <span style={{ color: '#10b981', fontWeight: 700 }}>{slots.length}</span> total — PUBLIC slots visible to patients
          </p>
        </div>
        <button onClick={() => setShowForm(s => !s)}
          style={{ padding: '9px 20px', background: showForm ? 'rgba(239,68,68,0.1)' : 'linear-gradient(135deg,#10b981,#059669)', border: showForm ? '1px solid rgba(239,68,68,0.3)' : 'none', borderRadius: 10, color: showForm ? '#ef4444' : '#fff', fontWeight: 700, fontSize: 13, cursor: 'pointer', boxShadow: showForm ? 'none' : '0 4px 16px rgba(16,185,129,0.35)', transition: 'all .2s', fontFamily: 'inherit' }}>
          {showForm ? '✕ Close' : '+ Add Slot'}
        </button>
      </div>

      {showForm && (
        <div style={{ borderRadius: 18, background: 'rgba(14,20,32,0.92)', border: '1px solid rgba(16,185,129,0.3)', backdropFilter: 'blur(18px)', padding: 24, marginBottom: 24, overflow: 'hidden', animation: 'fadeIn .2s ease', boxShadow: '0 8px 40px rgba(0,0,0,0.35), 0 0 30px rgba(16,185,129,0.06)' }}>
          <div style={{ display: 'flex', gap: 3, background: 'rgba(255,255,255,0.03)', border: '1px solid rgba(255,255,255,0.06)', borderRadius: 11, padding: 4, marginBottom: 22, width: 'fit-content' }}>
            {[['single', '📅 Single Slot'], ['bulk', '🗂 Bulk Create']].map(([v, l]) => (
              <button key={v} onClick={() => setTab(v)} style={{ padding: '8px 18px', borderRadius: 8, border: tab === v ? '1px solid rgba(16,185,129,0.4)' : '1px solid transparent', cursor: 'pointer', background: tab === v ? 'rgba(16,185,129,0.12)' : 'transparent', color: tab === v ? '#10b981' : 'rgba(255,255,255,0.4)', fontWeight: tab === v ? 700 : 500, fontSize: 13, fontFamily: 'inherit', transition: 'all .2s' }}>{l}</button>
            ))}
          </div>

          {tab === 'single' ? (
            <>
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(180px, 1fr))', gap: 14 }}>
                <div className="form-group">
                  <label className="form-label">Start Time</label>
                  <input type="datetime-local" className="form-input" value={form.startTime} min={minDateTime} onChange={e => set('startTime', e.target.value)} />
                </div>
                <div className="form-group">
                  <label className="form-label">End Time</label>
                  <input type="datetime-local" className="form-input" value={form.endTime} min={form.startTime || minDateTime} onChange={e => set('endTime', e.target.value)} />
                </div>
                <div className="form-group">
                  <label className="form-label">Duration (min)</label>
                  <select className="form-input" value={form.duration} onChange={e => set('duration', Number(e.target.value))}>
                    {[15, 30, 45, 60, 90, 120].map(d => <option key={d} value={d}>{d} min</option>)}
                  </select>
                </div>
                <div className="form-group">
                  <label className="form-label">Capacity</label>
                  <input type="number" className="form-input" value={form.capacity} min={1} max={50} onChange={e => set('capacity', Number(e.target.value))} />
                </div>
                <div className="form-group">
                  <label className="form-label">Price (₹)</label>
                  <input type="number" className="form-input" value={form.price} min={0} placeholder="500" onChange={e => set('price', e.target.value)} />
                </div>
              </div>
              <p style={{ fontSize: 12, color: 'var(--text-muted)', margin: '8px 0 12px' }}>
                ℹ️ Slot visibility is set to <strong>PUBLIC</strong> — immediately visible to all patients on the booking page
              </p>
              <div style={{ display: 'flex', gap: 10 }}>
                <button className="btn btn-outline" onClick={() => setShowForm(false)}>Cancel</button>
                <button className="btn btn-primary" onClick={create} disabled={creating}>{creating ? 'Creating...' : 'Create Slot'}</button>
              </div>
            </>
          ) : (
            <>
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(180px, 1fr))', gap: 14 }}>
                <div className="form-group">
                  <label className="form-label">Start Date</label>
                  <input type="date" className="form-input" value={bulkForm.startDate} min={today} onChange={e => setBulk('startDate', e.target.value)} />
                </div>
                <div className="form-group">
                  <label className="form-label">End Date</label>
                  <input type="date" className="form-input" value={bulkForm.endDate} min={bulkForm.startDate || today} onChange={e => setBulk('endDate', e.target.value)} />
                </div>
                <div className="form-group">
                  <label className="form-label">Start Hour</label>
                  <input type="time" className="form-input" value={bulkForm.startHour} onChange={e => setBulk('startHour', e.target.value)} />
                </div>
                <div className="form-group">
                  <label className="form-label">End Hour</label>
                  <input type="time" className="form-input" value={bulkForm.endHour} onChange={e => setBulk('endHour', e.target.value)} />
                </div>
                <div className="form-group">
                  <label className="form-label">Duration (min)</label>
                  <select className="form-input" value={bulkForm.duration} onChange={e => setBulk('duration', Number(e.target.value))}>
                    {[15, 30, 45, 60, 90, 120].map(d => <option key={d} value={d}>{d} min</option>)}
                  </select>
                </div>
                <div className="form-group">
                  <label className="form-label">Capacity</label>
                  <input type="number" className="form-input" value={bulkForm.capacity} min={1} max={50} onChange={e => setBulk('capacity', Number(e.target.value))} />
                </div>
                <div className="form-group">
                  <label className="form-label">Price (₹)</label>
                  <input type="number" className="form-input" value={bulkForm.price} min={0} placeholder="500" onChange={e => setBulk('price', e.target.value)} />
                </div>
              </div>

              <div className="form-group" style={{ marginTop: 4 }}>
                <label className="form-label">Days of Week</label>
                <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
                  {DAYS.map((day, i) => (
                    <button key={i} type="button" onClick={() => toggleDay(i)}
                      style={{ padding: '6px 14px', borderRadius: 8, border: '1.5px solid', borderColor: bulkForm.daysOfWeek.includes(i) ? 'var(--primary)' : 'var(--border)', background: bulkForm.daysOfWeek.includes(i) ? 'var(--primary-light)' : 'transparent', color: bulkForm.daysOfWeek.includes(i) ? 'var(--primary)' : 'var(--text-muted)', cursor: 'pointer', fontWeight: bulkForm.daysOfWeek.includes(i) ? 600 : 400, fontSize: 13 }}>
                      {day}
                    </button>
                  ))}
                </div>
              </div>

              {previewCount > 0 && (
                <p style={{ fontSize: 13, color: 'var(--primary)', fontWeight: 600, margin: '10px 0 12px', background: 'var(--primary-light)', padding: '8px 12px', borderRadius: 8 }}>
                  📅 Will create approximately <strong>{previewCount}</strong> slot{previewCount !== 1 ? 's' : ''} — all visible to patients
                </p>
              )}

              <div style={{ display: 'flex', gap: 10 }}>
                <button className="btn btn-outline" onClick={() => setShowForm(false)}>Cancel</button>
                <button className="btn btn-primary" onClick={createBulk} disabled={creating}>{creating ? `Creating ${previewCount} slots...` : '🗂 Create Bulk Slots'}</button>
              </div>
            </>
          )}
        </div>
      )}

      {loading ? <SkeletonLoader count={6} /> : slots.length === 0 ? (
        <div style={{ padding: '56px 24px', textAlign: 'center', borderRadius: 18, background: 'rgba(14,20,32,0.85)', border: '1px solid rgba(255,255,255,0.06)', backdropFilter: 'blur(16px)' }}>
          <div style={{ fontSize: 52, marginBottom: 14, filter: 'drop-shadow(0 0 14px rgba(16,185,129,0.4))' }}>🕐</div>
          <h3 style={{ margin: '0 0 10px', fontSize: 18 }}>No slots yet</h3>
          <p style={{ color: 'var(--text-muted)', margin: '0 0 22px', fontSize: 14 }}>Create your first availability slot — patients can immediately book PUBLIC slots</p>
          <button onClick={() => setShowForm(true)} style={{ padding: '11px 28px', background: 'linear-gradient(135deg,#10b981,#059669)', border: 'none', borderRadius: 11, color: '#fff', fontWeight: 700, fontSize: 14, cursor: 'pointer', boxShadow: '0 4px 18px rgba(16,185,129,0.4)', fontFamily: 'inherit' }}>+ Create Slot</button>
        </div>
      ) : (
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(260px, 1fr))', gap: 16 }}>
          {slots.map(s => (
            <div key={s.id} style={{ position: 'relative' }}>
              <SlotCard slot={s} showBook={false} showDelete={true} onDelete={deleteSlot} />
              <button onClick={() => cloneSlot(s)}
                style={{ position: 'absolute', top: 12, right: 48, background: 'var(--surface-2)', border: '1px solid var(--border)', borderRadius: 6, cursor: 'pointer', padding: '3px 8px', fontSize: 12, color: 'var(--text-muted)' }}
                title="Clone to next week">📋</button>
            </div>
          ))}
        </div>
      )}
      <style>{`@keyframes fadeIn{from{opacity:0;transform:translateY(-8px)}to{opacity:1;transform:none}}`}</style>
    </div>
  );
};

export default ProviderSlots;

