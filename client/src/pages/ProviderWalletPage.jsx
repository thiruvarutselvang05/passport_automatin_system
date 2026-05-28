import React, { useState, useEffect } from 'react';
import BackButton from '../components/common/BackButton';
import api from '../api/axios';
import toast from 'react-hot-toast';

const TRANSACTIONS = [
  { id: 1, type: 'credit', desc: 'Appointment — Priya Sharma', amount: 1080, date: '2026-03-10', status: 'settled' },
  { id: 2, type: 'credit', desc: 'Appointment — Rahul Kumar', amount: 1080, date: '2026-03-09', status: 'settled' },
  { id: 3, type: 'debit', desc: 'Weekly Payout to HDFC ••4521', amount: -8640, date: '2026-03-07', status: 'completed' },
  { id: 4, type: 'credit', desc: 'Appointment — Ananya Patel', amount: 1080, date: '2026-03-06', status: 'settled' },
  { id: 5, type: 'debit', desc: 'Platform Commission (10%)', amount: -120, date: '2026-03-06', status: 'deducted' },
];

const ProviderWalletPage = () => {
  useEffect(() => {
    api.get('/provider/wallet').then(r => {
      const d = r.data || {};
      setBank(b => ({ ...b, balance: d.walletBalance || 0 }));
    }).catch(() => {});
  }, []);
  const [balance] = useState(4320);
  const [pending] = useState(2160);
  const [showBank, setShowBank] = useState(false);
  const [bank, setBank] = useState({ name: '', accountNo: '', ifsc: '', branch: '' });
  const [savedBank] = useState({ name: 'HDFC Bank', accountNo: '••••••4521', ifsc: 'HDFC0001234', branch: 'Chennai Main' });
  const [requestPayout, setRequestPayout] = useState(false);
  const [payoutAmount, setPayoutAmount] = useState('');

  const submitBank = async () => {
    if (!bank.accountNo || !bank.ifsc) { toast.error('Fill all bank details'); return; }
    try {
      await api.put('/provider/wallet/bank', { bankAccountNumber: bank.accountNo, bankIfsc: bank.ifsc, bankAccountName: bank.name });
      toast.success('Bank account linked successfully!');
      setShowBank(false);
    } catch { toast.error('Failed to link bank account'); }
  };

  const submitPayout = () => {
    const amt = Number(payoutAmount);
    if (!amt || amt > balance) { toast.error('Invalid amount'); return; }
    api.post('/provider/wallet/payout', { amount: amt })
      .then(() => { toast.success(`₹${amt} payout initiated!`); setRequestPayout(false); setPayoutAmount(''); })
      .catch(() => toast.error('Failed to request payout'));
  };

  return (
    <div className="page-content" style={{ width: '100%', padding: '24px 32px', minHeight: 'calc(100vh - 60px)' }}>
      <BackButton />
      <div style={{ marginBottom:26 }}>
        <div style={{ display:'flex', alignItems:'center', gap:12, marginBottom:5 }}>
          <div style={{ width:4, height:26, background:'linear-gradient(to bottom,#10b981,#06b6d4)', borderRadius:2, boxShadow:'0 0 10px rgba(16,185,129,0.5)' }} />
          <h1 style={{ margin:0, fontSize:'clamp(1.3rem,2.5vw,1.8rem)', fontWeight:800 }}>Earnings Wallet</h1>
        </div>
        <p style={{ color:'var(--text-muted)', margin:'0 0 0 16px', fontSize:14 }}>Track your earnings and manage payouts</p>
      </div>

      <div style={{ display:'grid', gridTemplateColumns:'repeat(3,1fr)', gap:14, marginBottom:22 }}>
        {[['💰', balance, 'Available Balance', '#10b981'], ['⏳', pending, 'Pending Settlement', '#f59e0b'], ['📤', 24960, 'Total Earned', '#6366f1']].map(([icon, val, label, color]) => (
          <div key={label}
            style={{ padding:'20px 16px', borderRadius:16, position:'relative', overflow:'hidden', background:'rgba(14,20,32,0.85)', backdropFilter:'blur(18px)', border:`1px solid ${color}20`, textAlign:'center', transition:'all .28s', boxShadow:`0 0 16px ${color}10` }}
            onMouseEnter={e => { e.currentTarget.style.transform='translateY(-3px)'; e.currentTarget.style.boxShadow=`0 0 28px ${color}20, 0 12px 28px rgba(0,0,0,0.35)`; }}
            onMouseLeave={e => { e.currentTarget.style.transform='none'; e.currentTarget.style.boxShadow=`0 0 16px ${color}10`; }}>
            <div style={{ position:'absolute', top:0, left:0, right:0, height:2, background:`linear-gradient(90deg,transparent,${color},transparent)` }} />
            <div style={{ fontSize:26, marginBottom:8, filter:`drop-shadow(0 0 8px ${color}60)` }}>{icon}</div>
            <div style={{ fontSize:'1.5rem', fontWeight:800, color, textShadow:`0 0 12px ${color}50` }}>₹{val.toLocaleString()}</div>
            <div style={{ fontSize:12, color:'rgba(255,255,255,0.4)', marginTop:4 }}>{label}</div>
          </div>
        ))}
      </div>

      <div style={{ display:'flex', gap:10, marginBottom:22 }}>
        <button onClick={() => setRequestPayout(true)}
          style={{ flex:1, padding:'11px', background:'linear-gradient(135deg,#10b981,#059669)', border:'none', borderRadius:11, color:'#fff', fontWeight:700, fontSize:14, cursor:'pointer', fontFamily:'inherit', boxShadow:'0 4px 16px rgba(16,185,129,0.35)', transition:'all .2s' }}
          onMouseEnter={e => { e.currentTarget.style.transform='translateY(-2px)'; e.currentTarget.style.boxShadow='0 8px 24px rgba(16,185,129,0.5)'; }}
          onMouseLeave={e => { e.currentTarget.style.transform=''; e.currentTarget.style.boxShadow='0 4px 16px rgba(16,185,129,0.35)'; }}>
          📤 Request Payout
        </button>
        <button onClick={() => setShowBank(true)}
          style={{ padding:'11px 20px', background:'rgba(255,255,255,0.04)', border:'1px solid rgba(255,255,255,0.1)', borderRadius:11, color:'rgba(255,255,255,0.6)', fontWeight:700, fontSize:14, cursor:'pointer', fontFamily:'inherit', transition:'all .2s' }}
          onMouseEnter={e => { e.currentTarget.style.borderColor='rgba(0,212,255,0.4)'; e.currentTarget.style.color='#00d4ff'; }}
          onMouseLeave={e => { e.currentTarget.style.borderColor='rgba(255,255,255,0.1)'; e.currentTarget.style.color='rgba(255,255,255,0.6)'; }}>
          🏦 Bank Account
        </button>
      </div>

      {requestPayout && (
        <div style={{ borderRadius:16, background:'rgba(14,20,32,0.85)', border:'1px solid rgba(16,185,129,0.25)', backdropFilter:'blur(18px)', padding:20, marginBottom:20 }}>
          <div style={{ display:'flex', alignItems:'center', gap:9, marginBottom:16 }}><div style={{ width:3, height:16, background:'#10b981', borderRadius:2 }} /><h3 style={{ margin:0, fontSize:15, fontWeight:700 }}>Request Payout</h3></div>
          <div style={{ background: 'var(--surface-2)', borderRadius: 10, padding: '10px 14px', marginBottom: 14, display: 'flex', gap: 10, alignItems: 'center' }}>
            <span style={{ fontSize: 20 }}>🏦</span>
            <div><div style={{ fontWeight: 600, fontSize: 14 }}>{savedBank.name}</div><div style={{ fontSize: 12, color: 'var(--text-muted)' }}>{savedBank.accountNo} · {savedBank.ifsc}</div></div>
          </div>
          <div style={{ marginBottom:14 }}>
            <label style={{ fontSize:11, fontWeight:700, color:'rgba(255,255,255,0.4)', textTransform:'uppercase', letterSpacing:'.8px', display:'block', marginBottom:7 }}>Amount (max ₹{balance.toLocaleString()})</label>
            <input type="number" value={payoutAmount} style={{ width:'100%', padding:'11px 14px', background:'rgba(8,14,28,0.8)', border:'1px solid rgba(255,255,255,0.1)', borderRadius:10, color:'var(--text)', fontSize:14, outline:'none', fontFamily:'inherit', boxSizing:'border-box', transition:'border-color .2s' }} onFocus={e=>e.target.style.borderColor='rgba(16,185,129,0.5)'} onBlur={e=>e.target.style.borderColor='rgba(255,255,255,0.1)'} onChange={e => setPayoutAmount(e.target.value)} max={balance} placeholder="Enter amount" />
          </div>
          <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', marginBottom: 14 }}>
            {[1000, 2000, balance].map(a => <button key={a} onClick={() => setPayoutAmount(String(a))} className="btn btn-outline btn-sm">₹{a.toLocaleString()}</button>)}
          </div>
          <div style={{ background: 'rgba(16,185,129,0.08)', borderRadius: 10, padding: '10px 14px', marginBottom: 14, fontSize: 13 }}>
            ℹ️ Payouts are processed within 1–2 business days. Weekly automatic payouts are scheduled every Monday.
          </div>
          <div style={{ display: 'flex', gap: 10 }}>
            <button onClick={submitPayout} className="btn btn-primary btn-sm">Confirm Payout</button>
            <button onClick={() => setRequestPayout(false)} className="btn btn-outline btn-sm">Cancel</button>
          </div>
        </div>
      )}

      {showBank && (
        <div style={{ borderRadius:16, background:'rgba(14,20,32,0.85)', border:'1px solid rgba(0,212,255,0.2)', backdropFilter:'blur(18px)', padding:20, marginBottom:20 }}>
          <div style={{ display:'flex', alignItems:'center', gap:9, marginBottom:16 }}><div style={{ width:3, height:16, background:'#00d4ff', borderRadius:2 }} /><h3 style={{ margin:0, fontSize:15, fontWeight:700 }}>Link Bank Account</h3></div>
          {[['name', 'Bank Name', 'HDFC Bank'], ['accountNo', 'Account Number', '123456789012'], ['ifsc', 'IFSC Code', 'HDFC0001234'], ['branch', 'Branch', 'Chennai Main Branch']].map(([k, l, ph]) => (
            <div key={k} style={{ marginBottom:14 }}>
              <label style={{ fontSize:11, fontWeight:700, color:'rgba(255,255,255,0.4)', textTransform:'uppercase', letterSpacing:'.8px', display:'block', marginBottom:7 }}>{l}</label>
              <input value={bank[k]} style={{ width:'100%', padding:'11px 14px', background:'rgba(8,14,28,0.8)', border:'1px solid rgba(255,255,255,0.1)', borderRadius:10, color:'var(--text)', fontSize:14, outline:'none', fontFamily:'inherit', boxSizing:'border-box', transition:'border-color .2s' }} onFocus={e=>e.target.style.borderColor='rgba(0,212,255,0.5)'} onBlur={e=>e.target.style.borderColor='rgba(255,255,255,0.1)'} onChange={e => setBank(b => ({ ...b, [k]: e.target.value }))} placeholder={ph} />
            </div>
          ))}
          <div style={{ fontSize: 12, color: 'var(--text-muted)', marginBottom: 14 }}>🔒 Your bank details are encrypted and stored securely. We use RBI-compliant payment processing.</div>
          <div style={{ display: 'flex', gap: 10 }}>
            <button onClick={submitBank} className="btn btn-primary btn-sm">Link Account</button>
            <button onClick={() => setShowBank(false)} className="btn btn-outline btn-sm">Cancel</button>
          </div>
        </div>
      )}

      <div style={{ borderRadius:16, background:'rgba(14,20,32,0.85)', border:'1px solid rgba(255,255,255,0.07)', backdropFilter:'blur(16px)', overflow:'hidden' }}>
        <div style={{ padding:'14px 20px', borderBottom:'1px solid rgba(255,255,255,0.05)', display:'flex', alignItems:'center', gap:8 }}><div style={{ width:3, height:16, background:'#10b981', borderRadius:2 }} /><h3 style={{ margin:0, fontSize:14, fontWeight:700 }}>Transaction History</h3></div>
        <div style={{ padding:'0 0 4px' }}>
        {TRANSACTIONS.map(t => (
          <div key={t.id} style={{ display:'flex', justifyContent:'space-between', alignItems:'center', padding:'12px 20px', borderBottom:'1px solid rgba(255,255,255,0.04)', transition:'background .15s' }} onMouseEnter={e => e.currentTarget.style.background='rgba(16,185,129,0.025)'} onMouseLeave={e => e.currentTarget.style.background='transparent'}>
            <div style={{ display: 'flex', gap: 10, alignItems: 'center' }}>
              <div style={{ width: 36, height: 36, borderRadius: 10, background: t.type === 'credit' ? 'rgba(16,185,129,0.1)' : 'rgba(239,68,68,0.1)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 18 }}>
                {t.type === 'credit' ? '📥' : '📤'}
              </div>
              <div>
                <div style={{ fontWeight: 500, fontSize: 14 }}>{t.desc}</div>
                <div style={{ fontSize: 12, color: 'var(--text-muted)' }}>{t.date}</div>
              </div>
            </div>
            <div style={{ textAlign: 'right' }}>
              <div style={{ fontWeight: 700, fontSize: 16, color: t.type === 'credit' ? '#10b981' : '#ef4444' }}>
                {t.type === 'credit' ? '+' : ''}₹{Math.abs(t.amount).toLocaleString()}
              </div>
              <div style={{ fontSize: 11, color: 'var(--text-muted)' }}>{t.status}</div>
            </div>
          </div>
        ))}
        </div>
      </div>
    </div>
  );
};
export default ProviderWalletPage;
