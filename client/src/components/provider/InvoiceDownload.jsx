import React, { useState } from 'react';
import api from '../../api/axios';
import { formatDateTime, formatCurrency } from '../../utils/helpers';
import toast from 'react-hot-toast';

const InvoiceDownload = ({ appointment, payment }) => {
  const [loading, setLoading] = useState(false);

  const download = async () => {
    setLoading(true);
    try {
      const r = await api.get(`/payments/${payment?.id || appointment?.paymentId}/invoice`, { responseType: 'blob' });
      const url = URL.createObjectURL(new Blob([r.data], { type: 'application/pdf' }));
      const a = document.createElement('a');
      a.href = url; a.download = `invoice-${appointment?.id || payment?.id}.pdf`;
      a.click(); URL.revokeObjectURL(url);
      toast.success('Invoice downloaded!');
    } catch { toast.error('Could not download invoice'); }
    finally { setLoading(false); }
  };

  const printInvoice = () => {
    const w = window.open('', '_blank');
    w.document.write(`
      <html><head><title>Invoice — AppointMed</title>
      <style>
        body{font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',sans-serif;padding:48px;max-width:640px;margin:auto;color:#111;background:#fff}
        .header{text-align:center;margin-bottom:36px;padding-bottom:24px;border-bottom:2px solid #6366f1}
        h1{color:#6366f1;margin:0 0 6px;font-size:26px} .sub{color:#64748b;font-size:14px}
        .row{display:flex;justify-content:space-between;align-items:center;padding:11px 0;border-bottom:1px solid #f1f5f9;font-size:14px}
        .row span:first-child{color:#64748b} .row span:last-child{font-weight:600}
        .total{font-weight:800;font-size:18px;color:#6366f1;border-bottom:2px solid #6366f1}
        .footer{margin-top:36px;color:#94a3b8;font-size:12px;text-align:center}
        @media print{body{padding:20px}}
      </style></head><body>
      <div class="header"><h1>🏥 AppointMed</h1><p class="sub">Tax Invoice</p></div>
      <div class="row"><span>Invoice ID</span><span>#${(appointment?.id || 'N/A').slice(0, 8).toUpperCase()}</span></div>
      <div class="row"><span>Appointment Date</span><span>${formatDateTime(appointment?.slotStartTime)}</span></div>
      <div class="row"><span>Provider</span><span>Dr. ${appointment?.providerName || 'N/A'}</span></div>
      <div class="row"><span>Patient</span><span>${appointment?.userName || 'N/A'}</span></div>
      <div class="row"><span>Consultation Fee</span><span>${formatCurrency(payment?.amount || 0)}</span></div>
      <div class="row total"><span>Total Payable</span><span>${formatCurrency(payment?.amount || 0)}</span></div>
      <p class="footer">Thank you for choosing AppointMed. This is a computer-generated invoice.</p>
      </body></html>
    `);
    w.document.close(); w.print();
  };

  return (
    <div style={{ display: 'flex', gap: 7 }}>
      <button onClick={printInvoice}
        style={{ padding: '6px 14px', background: 'rgba(255,255,255,0.04)', border: '1px solid rgba(255,255,255,0.1)', borderRadius: 8, color: 'rgba(255,255,255,0.55)', fontWeight: 600, fontSize: 12, cursor: 'pointer', fontFamily: 'inherit', transition: 'all .2s' }}
        onMouseEnter={e => { e.currentTarget.style.borderColor = 'rgba(0,212,255,0.35)'; e.currentTarget.style.color = '#00d4ff'; }}
        onMouseLeave={e => { e.currentTarget.style.borderColor = 'rgba(255,255,255,0.1)'; e.currentTarget.style.color = 'rgba(255,255,255,0.55)'; }}>
        🖨️ Print
      </button>
      <button onClick={download} disabled={loading}
        style={{ padding: '6px 14px', background: 'rgba(255,255,255,0.04)', border: '1px solid rgba(255,255,255,0.1)', borderRadius: 8, color: 'rgba(255,255,255,0.55)', fontWeight: 600, fontSize: 12, cursor: loading ? 'not-allowed' : 'pointer', fontFamily: 'inherit', transition: 'all .2s', opacity: loading ? 0.6 : 1 }}
        onMouseEnter={e => { if (!loading) { e.currentTarget.style.borderColor = 'rgba(99,102,241,0.35)'; e.currentTarget.style.color = '#a855f7'; } }}
        onMouseLeave={e => { e.currentTarget.style.borderColor = 'rgba(255,255,255,0.1)'; e.currentTarget.style.color = 'rgba(255,255,255,0.55)'; }}>
        {loading ? '…' : '⬇️ PDF'}
      </button>
    </div>
  );
};

export default InvoiceDownload;
