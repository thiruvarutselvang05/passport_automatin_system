import { formatDateTime, formatCurrency } from './helpers';

export const generateInvoiceHTML = (appointment, payment) => `
<!DOCTYPE html>
<html>
<head>
  <meta charset="utf-8"/>
  <title>Invoice #${appointment?.id}</title>
  <style>
    * { margin: 0; padding: 0; box-sizing: border-box; }
    body { font-family: 'Helvetica Neue', Arial, sans-serif; padding: 48px; color: #1e293b; }
    .header { display: flex; justify-content: space-between; align-items: flex-start; margin-bottom: 48px; padding-bottom: 24px; border-bottom: 3px solid #6366f1; }
    .brand h1 { font-size: 28px; color: #6366f1; }
    .brand p { font-size: 13px; color: #64748b; margin-top: 4px; }
    .invoice-meta { text-align: right; }
    .invoice-meta h2 { font-size: 22px; color: #64748b; text-transform: uppercase; letter-spacing: 2px; }
    .invoice-meta p { font-size: 13px; color: #64748b; margin-top: 4px; }
    .parties { display: grid; grid-template-columns: 1fr 1fr; gap: 40px; margin-bottom: 40px; }
    .party h3 { font-size: 12px; text-transform: uppercase; color: #64748b; letter-spacing: 1px; margin-bottom: 10px; }
    .party p { font-size: 14px; line-height: 1.6; }
    .party strong { font-size: 16px; color: #1e293b; }
    table { width: 100%; border-collapse: collapse; margin-bottom: 24px; }
    th { background: #f8fafc; padding: 12px 16px; text-align: left; font-size: 12px; text-transform: uppercase; color: #64748b; letter-spacing: .5px; }
    td { padding: 14px 16px; border-bottom: 1px solid #f1f5f9; font-size: 14px; }
    .total-section { display: flex; justify-content: flex-end; margin-top: 24px; }
    .total-box { background: #f8fafc; border-radius: 12px; padding: 20px 28px; min-width: 240px; }
    .total-row { display: flex; justify-content: space-between; gap: 40px; padding: 6px 0; font-size: 14px; color: #64748b; }
    .total-final { border-top: 2px solid #6366f1; margin-top: 10px; padding-top: 10px; font-weight: 700; font-size: 18px; color: #6366f1; }
    .footer { margin-top: 48px; padding-top: 24px; border-top: 1px solid #f1f5f9; text-align: center; font-size: 12px; color: #94a3b8; }
    .badge { display: inline-block; padding: 4px 12px; border-radius: 20px; font-size: 12px; font-weight: 600; background: #dcfce7; color: #16a34a; }
  </style>
</head>
<body>
  <div class="header">
    <div class="brand"><h1>🏥 AppointMed</h1><p>Smart Appointment Scheduling</p></div>
    <div class="invoice-meta"><h2>Invoice</h2><p>#${appointment?.id || 'N/A'}</p><p>${formatDateTime(new Date())}</p></div>
  </div>
  <div class="parties">
    <div class="party"><h3>From</h3><strong>AppointMed Platform</strong><p>appointment.med<br/>support@appointmed.com<br/>GST: 29AABCU9603R1Z3</p></div>
    <div class="party"><h3>Bill To</h3><strong>${appointment?.userName || 'Patient'}</strong><p>${appointment?.userEmail || ''}<br/>${appointment?.userPhone || ''}</p></div>
  </div>
  <table>
    <thead><tr><th>Description</th><th>Provider</th><th>Date</th><th>Amount</th></tr></thead>
    <tbody>
      <tr>
        <td>Medical Consultation</td>
        <td>Dr. ${appointment?.providerName || 'N/A'}<br/><small style="color:#64748b">${appointment?.specialization || ''}</small></td>
        <td>${formatDateTime(appointment?.slotStartTime)}</td>
        <td>${formatCurrency(payment?.amount || 0)}</td>
      </tr>
    </tbody>
  </table>
  <div class="total-section">
    <div class="total-box">
      <div class="total-row"><span>Subtotal</span><span>${formatCurrency(payment?.amount || 0)}</span></div>
      <div class="total-row"><span>Platform fee</span><span>${formatCurrency(0)}</span></div>
      <div class="total-row"><span>Tax (GST 18%)</span><span>${formatCurrency((payment?.amount || 0) * 0.18)}</span></div>
      <div class="total-row total-final"><span>Total</span><span>${formatCurrency((payment?.amount || 0) * 1.18)}</span></div>
    </div>
  </div>
  <div style="margin-top:24px"><span class="badge">✓ Payment Received</span></div>
  <div class="footer">Thank you for choosing AppointMed · This is a computer-generated invoice · No signature required</div>
</body>
</html>`;

export const printInvoice = (appointment, payment) => {
  const w = window.open('', '_blank', 'width=900,height=700');
  w.document.write(generateInvoiceHTML(appointment, payment));
  w.document.close();
  setTimeout(() => w.print(), 500);
};

export const downloadInvoice = async (appointment, payment) => {
  const html = generateInvoiceHTML(appointment, payment);
  const blob = new Blob([html], { type: 'text/html' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `invoice-${appointment?.id || Date.now()}.html`;
  a.click();
  URL.revokeObjectURL(url);
};
