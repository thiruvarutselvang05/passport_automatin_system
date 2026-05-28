import React from 'react';

const STATUS_CONFIG = {
  CONFIRMED:        { label: 'Confirmed',        color: '#10b981', dot: true },
  COMPLETED:        { label: 'Completed',        color: '#6366f1', dot: true },
  CANCELLED:        { label: 'Cancelled',        color: '#ef4444', dot: true },
  PENDING:          { label: 'Pending',          color: '#f59e0b', dot: true },
  PAID:             { label: 'Paid',             color: '#10b981', dot: true },
  UNPAID:           { label: 'Unpaid',           color: '#f59e0b', dot: true },
  REFUNDED:         { label: 'Refunded',         color: '#3b82f6', dot: true },
  REFUND_REQUESTED: { label: 'Refund Req.',      color: '#a855f7', dot: true },
  ACTIVE:           { label: 'Active',           color: '#10b981', dot: true },
  INACTIVE:         { label: 'Inactive',         color: '#94a3b8', dot: false },
  SUSPENDED:        { label: 'Suspended',        color: '#ef4444', dot: true },
  NO_SHOW:          { label: 'No Show',          color: '#ef4444', dot: true },
  FAILED:           { label: 'Failed',           color: '#ef4444', dot: true },
  BOOKED:           { label: 'Booked',           color: '#6366f1', dot: true },
  AVAILABLE:        { label: 'Available',        color: '#10b981', dot: true },
  DELETED:          { label: 'Deleted',          color: '#94a3b8', dot: false },
  OPEN:             { label: 'Open',             color: '#10b981', dot: true },
  RESOLVED:         { label: 'Resolved',         color: '#6366f1', dot: true },
  IN_PROGRESS:      { label: 'In Progress',      color: '#f59e0b', dot: true },
};

const StatusBadge = ({ status, className = '' }) => {
  const cfg = STATUS_CONFIG[status?.toUpperCase()] ||
    { label: status || 'Unknown', color: '#94a3b8', dot: false };

  return (
    <span
      className={className}
      style={{
        display: 'inline-flex', alignItems: 'center', gap: 5,
        padding: '3px 10px', borderRadius: 20,
        background: cfg.color + '15',
        border: '1px solid ' + cfg.color + '30',
        color: cfg.color,
        fontSize: 11, fontWeight: 700,
        letterSpacing: '.3px', whiteSpace: 'nowrap',
      }}
    >
      {cfg.dot && (
        <span style={{
          width: 5, height: 5, borderRadius: '50%',
          background: cfg.color,
          boxShadow: '0 0 5px ' + cfg.color,
          display: 'inline-block', flexShrink: 0,
        }} />
      )}
      {cfg.label}
    </span>
  );
};

export default StatusBadge;
