import React, { useState, useEffect } from 'react';
import BackButton from '../components/common/BackButton';
import api from '../api/axios';
import { formatDateTime, formatCurrency, handleApiError } from '../utils/helpers';
import StatusBadge from '../components/common/StatusBadge';
import InvoiceDownload from '../components/provider/InvoiceDownload';
import SkeletonLoader from '../components/common/SkeletonLoader';
import { exportCSV } from '../utils/exportHelpers';
import toast from 'react-hot-toast';
import { useNavigate } from 'react-router-dom';

const STATUS_COLORS = { PAID: '#10b981', COMPLETED: '#10b981', PENDING: '#f59e0b', REFUNDED: '#6366f1', REFUND_REQUESTED: '#a855f7', FAILED: '#ef4444' };
const FILTER_META = [
  { value: 'all',      label: 'All',     color: '#00d4ff' },
  { value: 'PAID',     label: 'Paid',    color: '#10b981' },
  { value: 'PENDING',  label: 'Pending', color: '#f59e0b' },
  { value: 'REFUNDED', label: 'Refunded',color: '#6366f1' },
  { value: 'FAILED',   label: 'Failed',  color: '#ef4444' },
];

const UserPayments = () => {
  const navigate = useNavigate();
  const [payments, setPayments] = useState([]);
  const [loading, setLoading]   = useState(true);
  const [filter, setFilter]     = useState('all');
  const [summary, setSummary]   = useState({});
  const [refunding, setRefunding] = useState(null);

  useEffect(() => {
    Promise.allSettled([
      api.get('/payments/user'),
      api.get('/payments/summary'),
    ]).then(([p, s]) => {
      setPayments(p.status === 'fulfilled' ? (p.value.data?.content || p.value.data || []) : []);
      setSummary(s.status === 'fulfilled' ? (s.value.data || {}) : {});
    }).finally(() => setLoading(false));
  }, []);

  const requestRefund = async (id) => {
    setRefunding(id);
    try {
      await api.post(`/payments/${id}/refund`);
      setPayments(prev => prev.map(p => p.id === id ? { ...p, status: 'REFUND_REQUESTED' } : p));
      toast.success('Refund request submitted!');
    } catch (err) { toast.error(handleApiError(err)); }
    finally { setRefunding(null); }
  };

  const totalSpent = payments
    .filter(p => p.status === 'PAID' || p.status === 'COMPLETED')
    .reduce((s, p) => s + (p.amount || 0), 0);

  const filtered = filter === 'all' ? payments : payments.filter(p => p.status?.toUpperCase() === filter.toUpperCase());

  const SUMMARY_CARDS = [
    { label: 'Total Spent', value: formatCurrency(totalSpent), icon: '💰', color: '#6366f1' },
    { label: 'Refunds Issued', value: formatCurrency(summary.refunds || 0), icon: '↩️', color: '#10b981' },
    { label: 'Pending', value: formatCurrency(summary.pending || 0), icon: '⏳', color: '#f59e0b' },
  ];

  return (
    <div className="page-content">
      <BackButton />
      {/* Header */}
      <div className="page-header">
        <div>
          <div style={{ display: 'flex', alignItems: 'center', gap: 12, marginBottom: 6 }}>
            <div style={{ width: 4, height: 26, background: 'linear-gradient(to bottom,#10b981,#06b6d4)', borderRadius: 2, boxShadow: '0 0 10px rgba(16,185,129,0.5)' }} />
            <h1 style={{ margin: 0, fontSize: 'clamp(1.3rem,2.5vw,1.8rem)', fontWeight: 800 }}>Payments & Billing</h1>
          </div>
          <p style={{ color: 'var(--text-muted)', margin: '0 0 0 16px', fontSize: 14 }}>Your complete payment history and invoices</p>
        </div>
        <div style={{ display: 'flex', gap: 10 }}>
          <button onClick={() => navigate('/dashboard/payments/budget')}
            style={{ padding: '9px 16px', background: 'rgba(255,255,255,0.04)', border: '1px solid rgba(255,255,255,0.1)', borderRadius: 10, color: 'rgba(255,255,255,0.55)', fontWeight: 600, fontSize: 13, cursor: 'pointer', fontFamily: 'inherit', transition: 'all .2s' }}
            onMouseEnter={e => { e.currentTarget.style.borderColor = 'rgba(16,185,129,0.4)'; e.currentTarget.style.color = '#10b981'; }}
            onMouseLeave={e => { e.currentTarget.style.borderColor = 'rgba(255,255,255,0.1)'; e.currentTarget.style.color = 'rgba(255,255,255,0.55)'; }}>
            📊 Budget
          </button>
          <button onClick={() => exportCSV(payments, 'payments.csv')}
            style={{ padding: '9px 18px', background: 'rgba(16,185,129,0.1)', border: '1px solid rgba(16,185,129,0.3)', borderRadius: 10, color: '#10b981', fontWeight: 700, fontSize: 13, cursor: 'pointer', fontFamily: 'inherit', transition: 'all .2s' }}
            onMouseEnter={e => e.currentTarget.style.background = 'rgba(16,185,129,0.18)'}
            onMouseLeave={e => e.currentTarget.style.background = 'rgba(16,185,129,0.1)'}>
            ⬇ Export CSV
          </button>
        </div>
      </div>

      {/* Summary cards */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(180px,1fr))', gap: 14, marginBottom: 24 }}>
        {SUMMARY_CARDS.map(c => (
          <div key={c.label}
            style={{ padding: '20px', borderRadius: 16, position: 'relative', overflow: 'hidden', background: 'rgba(14,20,32,0.85)', backdropFilter: 'blur(18px)', border: '1px solid ' + c.color + '20', boxShadow: '0 0 18px ' + c.color + '10, 0 4px 20px rgba(0,0,0,0.22)', transition: 'all .28s' }}
            onMouseEnter={e => { e.currentTarget.style.transform = 'translateY(-3px)'; e.currentTarget.style.boxShadow = '0 0 30px ' + c.color + '20, 0 12px 28px rgba(0,0,0,0.35)'; }}
            onMouseLeave={e => { e.currentTarget.style.transform = 'none'; e.currentTarget.style.boxShadow = '0 0 18px ' + c.color + '10, 0 4px 20px rgba(0,0,0,0.22)'; }}>
            <div style={{ position: 'absolute', top: 0, left: 0, right: 0, height: 2, background: 'linear-gradient(90deg,transparent,' + c.color + ',transparent)' }} />
            <div style={{ position: 'absolute', bottom: -12, right: -8, fontSize: 52, opacity: 0.05 }}>{c.icon}</div>
            <div style={{ fontSize: 26, marginBottom: 10, filter: 'drop-shadow(0 0 6px ' + c.color + '60)' }}>{c.icon}</div>
            <div style={{ fontSize: 'clamp(1.2rem,2vw,1.6rem)', fontWeight: 800, color: c.color, textShadow: '0 0 12px ' + c.color + '50', letterSpacing: '-0.5px', marginBottom: 4 }}>{c.value}</div>
            <div style={{ fontSize: 12, color: 'var(--text-muted)', fontWeight: 500 }}>{c.label}</div>
          </div>
        ))}
      </div>

      {/* Filter tabs */}
      <div style={{ display: 'flex', gap: 3, background: 'rgba(255,255,255,0.03)', border: '1px solid rgba(255,255,255,0.06)', borderRadius: 12, padding: 4, marginBottom: 20, width: 'fit-content', flexWrap: 'wrap' }}>
        {FILTER_META.map(f => (
          <button key={f.value} onClick={() => setFilter(f.value)}
            style={{ padding: '7px 16px', borderRadius: 9, border: filter === f.value ? '1px solid ' + f.color + '40' : '1px solid transparent', cursor: 'pointer', background: filter === f.value ? f.color + '12' : 'transparent', color: filter === f.value ? f.color : 'rgba(255,255,255,0.4)', fontWeight: filter === f.value ? 700 : 500, fontSize: 13, fontFamily: 'inherit', transition: 'all .2s' }}>
            {f.label}
          </button>
        ))}
      </div>

      {/* Table */}
      {loading ? <SkeletonLoader count={6} /> : filtered.length === 0 ? (
        <div style={{ padding: '60px 24px', textAlign: 'center', borderRadius: 18, background: 'rgba(14,20,32,0.85)', border: '1px solid rgba(255,255,255,0.06)', backdropFilter: 'blur(16px)' }}>
          <div style={{ fontSize: 52, marginBottom: 14, filter: 'drop-shadow(0 0 12px rgba(16,185,129,0.3))' }}>💳</div>
          <h3 style={{ margin: '0 0 8px', fontSize: 17 }}>No payment records</h3>
          <p style={{ color: 'var(--text-muted)', margin: 0, fontSize: 14 }}>
            {filter !== 'all' ? 'No ' + filter.toLowerCase() + ' payments found.' : 'Your payment history will appear here.'}
          </p>
        </div>
      ) : (
        <div style={{ borderRadius: 18, background: 'rgba(14,20,32,0.85)', border: '1px solid rgba(255,255,255,0.07)', backdropFilter: 'blur(16px)', overflow: 'hidden' }}>
          <table style={{ width: '100%', borderCollapse: 'collapse' }}>
            <thead>
              <tr>
                {['Appointment', 'Date', 'Amount', 'Method', 'Status', 'Actions'].map(h => (
                  <th key={h} style={{ padding: '11px 16px', textAlign: 'left', fontSize: 10, fontWeight: 800, letterSpacing: '1px', textTransform: 'uppercase', color: 'rgba(16,185,129,0.6)', borderBottom: '1px solid rgba(16,185,129,0.08)', background: 'rgba(16,185,129,0.025)' }}>{h}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {filtered.map((p, i) => {
                return (
                  <tr key={p.id}
                    style={{ transition: 'background .15s', borderBottom: i < filtered.length - 1 ? '1px solid rgba(255,255,255,0.04)' : 'none' }}
                    onMouseEnter={e => e.currentTarget.style.background = 'rgba(16,185,129,0.025)'}
                    onMouseLeave={e => e.currentTarget.style.background = 'transparent'}>
                    <td style={{ padding: '13px 16px' }}>
                      <div style={{ fontWeight: 700, fontSize: 13 }}>{p.providerName || p.description || '—'}</div>
                      <div style={{ fontSize: 11, color: 'var(--text-muted)', marginTop: 2, fontFamily: 'monospace' }}>#{(p.id?.slice(0, 8) || '—').toUpperCase()}</div>
                    </td>
                    <td style={{ padding: '13px 16px', fontSize: 12, color: 'var(--text-muted)' }}>{formatDateTime(p.createdAt || p.date)}</td>
                    <td style={{ padding: '13px 16px' }}>
                      <span style={{ fontWeight: 800, fontSize: 14, color: '#10b981', textShadow: '0 0 10px rgba(16,185,129,0.4)' }}>{formatCurrency(p.amount)}</span>
                    </td>
                    <td style={{ padding: '13px 16px', fontSize: 13, color: 'var(--text-muted)' }}>{p.paymentMethod || '—'}</td>
                    <td style={{ padding: '13px 16px' }}><StatusBadge status={p.status} /></td>
                    <td style={{ padding: '13px 16px' }}>
                      <div style={{ display: 'flex', gap: 6 }}>
                        <InvoiceDownload appointment={p} />
                        {(p.status === 'PAID' || p.status === 'COMPLETED') && (
                          <button onClick={() => requestRefund(p.id)} disabled={refunding === p.id}
                            style={{ padding: '5px 11px', background: 'rgba(99,102,241,0.1)', border: '1px solid rgba(99,102,241,0.25)', borderRadius: 7, color: '#6366f1', fontWeight: 700, fontSize: 11, cursor: 'pointer', fontFamily: 'inherit', opacity: refunding === p.id ? 0.6 : 1 }}>
                            {refunding === p.id ? '…' : '↩ Refund'}
                          </button>
                        )}
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
};

export default UserPayments;
