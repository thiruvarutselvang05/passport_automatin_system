import React, { useState, useEffect, useCallback } from 'react';
import BackButton from '../components/common/BackButton';
import api from '../api/axios';
import AvatarInitials from '../components/common/AvatarInitials';
import StatusBadge from '../components/common/StatusBadge';
import SkeletonLoader from '../components/common/SkeletonLoader';
import { formatDateTime, handleApiError } from '../utils/helpers';
import { exportCSV } from '../utils/exportHelpers';
import toast from 'react-hot-toast';
import useDebounce from '../hooks/useDebounce';

const ROLE_COLORS = { USER: '#6366f1', PROVIDER: '#10b981', ADMIN: '#f59e0b' };

const AdminUsers = () => {
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [role, setRole] = useState('');
  const [confirmDelete, setConfirmDelete] = useState(null);
  const [actionLoading, setActionLoading] = useState(null);
  const dSearch = useDebounce(search, 350);

  const load = useCallback(() => {
    setLoading(true);
    api.get(`/admin/users?search=${dSearch}&role=${role}`)
      .then(r => setUsers(r.data?.content || r.data || []))
      .catch(() => setUsers([]))
      .finally(() => setLoading(false));
  }, [dSearch, role]);

  useEffect(() => { load(); }, [load]);

  const action = async (id, act) => {
    setActionLoading(id + act);
    try {
      await api.patch(`/admin/users/${id}/${act}`);
      setUsers(prev => prev.map(u =>
        u.id === id
          ? { ...u, status: act === 'activate' ? 'ACTIVE' : act === 'suspend' ? 'SUSPENDED' : act === 'delete' ? 'DELETED' : u.status }
          : u
      ));
      if (act === 'delete') setUsers(prev => prev.filter(u => u.id !== id));
      toast.success(`User ${act}d successfully`);
      setConfirmDelete(null);
    } catch (err) {
      toast.error(handleApiError(err));
    } finally {
      setActionLoading(null);
    }
  };



  return (
    <div className="page-content">
      <BackButton />
      {/* Header */}
      <div className="page-header">
        <div>
          <div style={{ display: 'flex', alignItems: 'center', gap: 12, marginBottom: 6 }}>
            <div style={{ width: 4, height: 26, background: 'linear-gradient(to bottom,#f59e0b,#ef4444)', borderRadius: 2, boxShadow: '0 0 10px rgba(245,158,11,0.5)' }} />
            <h1 style={{ margin: 0, fontSize: 'clamp(1.3rem,2.5vw,1.8rem)', fontWeight: 800 }}>User Management</h1>
          </div>
          <p style={{ color: 'var(--text-muted)', margin: '0 0 0 16px', fontSize: 14 }}>
            {!loading && <span style={{ color: '#f59e0b', fontWeight: 600 }}>{users.length} users</span>} found
          </p>
        </div>
        <button onClick={() => exportCSV(users, 'users.csv')}
          style={{ padding: '9px 20px', background: 'rgba(245,158,11,0.1)', border: '1px solid rgba(245,158,11,0.3)', borderRadius: 10, color: '#f59e0b', fontWeight: 700, fontSize: 13, cursor: 'pointer', transition: 'all .2s', fontFamily: 'inherit' }}
          onMouseEnter={e => e.currentTarget.style.background = 'rgba(245,158,11,0.18)'}
          onMouseLeave={e => e.currentTarget.style.background = 'rgba(245,158,11,0.1)'}>
          ⬇ Export CSV
        </button>
      </div>

      {/* Filters */}
      <div style={{ display: 'flex', gap: 12, marginBottom: 22, flexWrap: 'wrap' }}>
        <div style={{ position: 'relative', flex: 1, minWidth: 220 }}>
          <span style={{ position: 'absolute', left: 12, top: '50%', transform: 'translateY(-50%)', fontSize: 14, pointerEvents: 'none' }}>🔍</span>
          <input type="text" value={search} onChange={e => setSearch(e.target.value)} placeholder="Search by name or email..."
            style={{ width: '100%', padding: '10px 12px 10px 36px', background: 'rgba(14,20,32,0.85)', border: '1px solid rgba(255,255,255,0.08)', borderRadius: 10, color: 'var(--text)', fontSize: 13, outline: 'none', transition: 'border-color .2s', fontFamily: 'inherit', boxSizing: 'border-box' }}
            onFocus={e => e.target.style.borderColor = 'rgba(245,158,11,0.45)'}
            onBlur={e => e.target.style.borderColor = 'rgba(255,255,255,0.08)'}
          />
        </div>
        <select value={role} onChange={e => setRole(e.target.value)}
          style={{ padding: '10px 14px', background: 'rgba(14,20,32,0.85)', border: '1px solid rgba(255,255,255,0.08)', borderRadius: 10, color: 'var(--text)', fontSize: 13, fontFamily: 'inherit', cursor: 'pointer', outline: 'none' }}>
          <option value="">All Roles</option>
          <option value="USER">Patient</option>
          <option value="PROVIDER">Provider</option>
          <option value="ADMIN">Admin</option>
        </select>
      </div>

      {/* Table */}
      {loading ? <SkeletonLoader count={6} /> : users.length === 0 ? (
        <div style={{ padding: '60px 24px', textAlign: 'center', borderRadius: 18, background: 'rgba(14,20,32,0.85)', border: '1px solid rgba(255,255,255,0.06)' }}>
          <div style={{ fontSize: 48, marginBottom: 14 }}>👥</div>
          <h3 style={{ margin: '0 0 8px' }}>No users found</h3>
          <p style={{ color: 'var(--text-muted)', margin: 0, fontSize: 14 }}>Try adjusting your search</p>
        </div>
      ) : (
        <div style={{ borderRadius: 18, background: 'rgba(14,20,32,0.85)', border: '1px solid rgba(255,255,255,0.07)', backdropFilter: 'blur(16px)', overflow: 'hidden' }}>
          <table style={{ width: '100%', borderCollapse: 'collapse' }}>
            <thead>
              <tr>
                {['User', 'Email', 'Role', 'Joined', 'Status', 'Actions'].map(h => (
                  <th key={h} style={{ padding: '11px 16px', textAlign: 'left', fontSize: 10, fontWeight: 800, letterSpacing: '1px', textTransform: 'uppercase', color: 'rgba(245,158,11,0.6)', borderBottom: '1px solid rgba(245,158,11,0.08)', background: 'rgba(245,158,11,0.025)' }}>{h}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {users.map((u, i) => (
                <tr key={u.id}
                  style={{ transition: 'background .15s', borderBottom: i < users.length - 1 ? '1px solid rgba(255,255,255,0.04)' : 'none' }}
                  onMouseEnter={e => e.currentTarget.style.background = 'rgba(245,158,11,0.025)'}
                  onMouseLeave={e => e.currentTarget.style.background = 'transparent'}>
                  <td style={{ padding: '12px 16px' }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                      <AvatarInitials name={`${u.firstName || ''} ${u.lastName || ''}`} size={34} />
                      <div>
                        <div style={{ fontWeight: 700, fontSize: 13 }}>{u.firstName} {u.lastName}</div>
                        {u.phone && <div style={{ fontSize: 11, color: 'var(--text-muted)' }}>📞 {u.phone}</div>}
                      </div>
                    </div>
                  </td>
                  <td style={{ padding: '12px 16px', color: 'var(--text-muted)', fontSize: 13 }}>{u.email}</td>
                  <td style={{ padding: '12px 16px' }}>
                    <span style={{ display: 'inline-flex', padding: '3px 10px', borderRadius: 20, fontSize: 11, fontWeight: 700, background: (ROLE_COLORS[u.role] || '#64748b') + '15', color: ROLE_COLORS[u.role] || '#64748b', border: '1px solid ' + (ROLE_COLORS[u.role] || '#64748b') + '30' }}>
                      {u.role || 'USER'}
                    </span>
                  </td>
                  <td style={{ padding: '12px 16px', fontSize: 12, color: 'var(--text-muted)' }}>{formatDateTime(u.createdAt)}</td>
                  <td style={{ padding: '12px 16px' }}><StatusBadge status={u.status || 'ACTIVE'} /></td>
                  <td style={{ padding: '12px 16px' }}>
                    <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
                      {u.status !== 'ACTIVE' && (
                        <button onClick={() => action(u.id, 'activate')} disabled={actionLoading === u.id + 'activate'}
                          style={{ padding: '5px 11px', background: 'rgba(16,185,129,0.1)', border: '1px solid rgba(16,185,129,0.28)', borderRadius: 7, color: '#10b981', fontWeight: 700, fontSize: 11, cursor: 'pointer', fontFamily: 'inherit' }}>
                          {actionLoading === u.id + 'activate' ? '…' : '✓ Activate'}
                        </button>
                      )}
                      {u.status !== 'SUSPENDED' && u.role !== 'ADMIN' && (
                        <button onClick={() => action(u.id, 'suspend')} disabled={actionLoading === u.id + 'suspend'}
                          style={{ padding: '5px 11px', background: 'rgba(245,158,11,0.08)', border: '1px solid rgba(245,158,11,0.25)', borderRadius: 7, color: '#f59e0b', fontWeight: 700, fontSize: 11, cursor: 'pointer', fontFamily: 'inherit' }}>
                          {actionLoading === u.id + 'suspend' ? '…' : '⏸ Suspend'}
                        </button>
                      )}
                      <button onClick={() => setConfirmDelete(u)}
                        style={{ padding: '5px 10px', background: 'rgba(239,68,68,0.07)', border: '1px solid rgba(239,68,68,0.2)', borderRadius: 7, color: '#ef4444', fontWeight: 700, fontSize: 11, cursor: 'pointer', fontFamily: 'inherit' }}>
                        🗑
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {/* Delete confirmation modal */}
      {confirmDelete && (
        <>
          <div onClick={() => setConfirmDelete(null)} style={{ position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.7)', backdropFilter: 'blur(6px)', zIndex: 400 }} />
          <div style={{ position: 'fixed', top: '50%', left: '50%', transform: 'translate(-50%,-50%)', zIndex: 401, width: 'min(95vw,400px)', background: 'linear-gradient(180deg,rgba(6,10,22,0.99),rgba(3,6,16,0.99))', border: '1px solid rgba(239,68,68,0.35)', borderRadius: 20, overflow: 'hidden', animation: 'modalPop .22s ease' }}>
            <div style={{ height: 2, background: 'linear-gradient(90deg,transparent,#ef4444,transparent)' }} />
            <div style={{ padding: '26px' }}>
              <div style={{ fontSize: 44, textAlign: 'center', marginBottom: 14 }}>⚠️</div>
              <h3 style={{ margin: '0 0 10px', textAlign: 'center', fontSize: 17 }}>Delete User?</h3>
              <p style={{ color: 'var(--text-muted)', textAlign: 'center', fontSize: 13, lineHeight: 1.6, marginBottom: 22 }}>
                This will permanently delete <strong>{confirmDelete.firstName} {confirmDelete.lastName}</strong> and all their data. This action cannot be undone.
              </p>
              <div style={{ display: 'flex', gap: 10 }}>
                <button onClick={() => setConfirmDelete(null)}
                  style={{ flex: 1, padding: '11px', background: 'rgba(255,255,255,0.04)', border: '1px solid rgba(255,255,255,0.1)', borderRadius: 10, color: 'rgba(255,255,255,0.6)', fontWeight: 700, cursor: 'pointer', fontFamily: 'inherit' }}>
                  Cancel
                </button>
                <button onClick={() => action(confirmDelete.id, 'delete')} disabled={actionLoading !== null}
                  style={{ flex: 1, padding: '11px', background: 'linear-gradient(135deg,#ef4444,#dc2626)', border: 'none', borderRadius: 10, color: '#fff', fontWeight: 700, cursor: 'pointer', fontFamily: 'inherit', boxShadow: '0 4px 16px rgba(239,68,68,0.35)' }}>
                  {actionLoading ? 'Deleting…' : 'Delete'}
                </button>
              </div>
            </div>
          </div>
        </>
      )}
      <style>{`@keyframes modalPop{from{opacity:0;transform:translate(-50%,-50%) scale(.9)}to{opacity:1;transform:translate(-50%,-50%) scale(1)}}`}</style>
    </div>
  );
};

export default AdminUsers;
