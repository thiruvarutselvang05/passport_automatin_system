import React, { useState, useRef } from 'react';
import { formatTime, formatDate } from '../../utils/helpers';
import api from '../../api/axios';
import toast from 'react-hot-toast';

const DragDropCalendar = ({ appointments = [], slots = [], onRescheduled }) => {
  const [dragging, setDragging] = useState(null);
  const [dragOver, setDragOver] = useState(null);

  const onDragStart = (appt) => { setDragging(appt); };
  const onDragEnd = () => { setDragging(null); setDragOver(null); };

  const onDrop = async (slot) => {
    if (!dragging || slot.bookedCount >= slot.capacity) return;
    if (!window.confirm(`Reschedule to ${formatDate(slot.startTime)} at ${formatTime(slot.startTime)}?`)) return;
    try {
      await api.patch(`/appointments/${dragging.id}/reschedule`, { newSlotId: slot.id });
      toast.success('Appointment rescheduled!');
      onRescheduled?.();
    } catch { toast.error('Reschedule failed'); }
    setDragging(null); setDragOver(null);
  };

  return (
    <div>
      {dragging && (
        <div style={{ position:'fixed', bottom:24, left:'50%', transform:'translateX(-50%)', background:'var(--primary)', color:'#fff', padding:'10px 20px', borderRadius:12, fontWeight:600, fontSize:14, zIndex:999, boxShadow:'0 8px 24px rgba(99,102,241,.4)' }}>
          Dragging: appointment with Dr. {dragging.providerName} — drop onto a new slot
        </div>
      )}

      <div style={{ display:'grid', gridTemplateColumns:'1fr 1fr', gap:20 }}>
        {/* Appointments to drag */}
        <div>
          <h4 style={{ margin:'0 0 12px', fontSize:14, color:'var(--text-muted)', textTransform:'uppercase', fontWeight:600, letterSpacing:.5 }}>Your Appointments</h4>
          {appointments.map(a => (
            <div key={a.id} draggable
              onDragStart={() => onDragStart(a)} onDragEnd={onDragEnd}
              style={{ padding:'12px 14px', background: dragging?.id === a.id ? 'var(--primary-light)' : 'var(--surface)', border:`2px solid ${dragging?.id===a.id?'var(--primary)':'var(--border)'}`, borderRadius:10, marginBottom:8, cursor:'grab', transition:'all .15s', opacity: dragging?.id===a.id ? 0.7 : 1 }}>
              <div style={{ fontWeight:600, fontSize:14 }}>Dr. {a.providerName}</div>
              <div style={{ fontSize:12, color:'var(--text-muted)' }}>{formatDate(a.slotStartTime)} · {formatTime(a.slotStartTime)}</div>
              <div style={{ fontSize:11, color:'var(--primary)', marginTop:3 }}>✊ Drag to reschedule</div>
            </div>
          ))}
          {appointments.length === 0 && <p style={{ color:'var(--text-muted)', fontSize:13 }}>No upcoming appointments</p>}
        </div>

        {/* Available slots to drop on */}
        <div>
          <h4 style={{ margin:'0 0 12px', fontSize:14, color:'var(--text-muted)', textTransform:'uppercase', fontWeight:600, letterSpacing:.5 }}>Available Slots</h4>
          {slots.map(s => {
            const full = s.bookedCount >= s.capacity;
            const isOver = dragOver === s.id;
            return (
              <div key={s.id}
                onDragOver={e => { e.preventDefault(); if (!full) setDragOver(s.id); }}
                onDragLeave={() => setDragOver(null)}
                onDrop={() => onDrop(s)}
                style={{ padding:'12px 14px', background: isOver ? 'rgba(16,185,129,.15)' : full ? 'var(--surface-2)' : 'var(--surface)', border:`2px solid ${isOver?'#10b981':full?'var(--border)':'var(--border)'}`, borderRadius:10, marginBottom:8, transition:'all .15s', opacity: full ? 0.5 : 1 }}>
                <div style={{ fontWeight:600, fontSize:14 }}>{formatDate(s.startTime)}</div>
                <div style={{ fontSize:12, color:'var(--text-muted)' }}>{formatTime(s.startTime)} — {formatTime(s.endTime)}</div>
                <div style={{ fontSize:11, color: full?'#ef4444':'#10b981', marginTop:3, fontWeight:600 }}>{full ? 'Full' : isOver ? '📥 Drop here!' : `${s.capacity - s.bookedCount} spots left`}</div>
              </div>
            );
          })}
          {slots.length === 0 && <p style={{ color:'var(--text-muted)', fontSize:13 }}>No available slots</p>}
        </div>
      </div>
    </div>
  );
};
export default DragDropCalendar;
