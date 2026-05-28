import React, { useState, useEffect } from 'react';
import BackButton from '../components/common/BackButton';
import api from '../api/axios';
import { useAuth } from '../context/AuthContext';
import { formatDateTime, formatCurrency } from '../utils/helpers';
import toast from 'react-hot-toast';

const ReferralPage = () => {
  const { user } = useAuth();
  const [data, setData] = useState({ code:'', totalReferrals:0, pendingEarnings:0, paidEarnings:0, referrals:[] });

  useEffect(() => {
    api.get('/referrals/my').then(r => setData(r.data || {})).catch(() => {});
  }, []);

  const referralLink = `${window.location.origin}/register?ref=${data.code || user?.referralCode || ''}`;
  const copyLink = () => { navigator.clipboard.writeText(referralLink); toast.success('Link copied!'); };
  const copyCode = () => { navigator.clipboard.writeText(data.code || ''); toast.success('Code copied!'); };
  const share = (p) => {
    const msg = `Join AppointMed and get ₹100 off your first appointment! Code: ${data.code}`;
    const urls = { whatsapp:`https://wa.me/?text=${encodeURIComponent(msg+' '+referralLink)}`, twitter:`https://twitter.com/intent/tweet?text=${encodeURIComponent(msg)}&url=${encodeURIComponent(referralLink)}` };
    window.open(urls[p], '_blank');
  };

  const STATS = [
    { icon:'👥', val: data.totalReferrals || 0,             label:'Total Referred', color:'#6366f1' },
    { icon:'⏳', val: formatCurrency(data.pendingEarnings || 0), label:'Pending',       color:'#f59e0b' },
    { icon:'💰', val: formatCurrency(data.paidEarnings    || 0), label:'Earned',        color:'#10b981' },
  ];

  return (
    <div className="page-content" style={{ maxWidth: '100%' }}>
      <BackButton />
      {/* Header */}
      <div style={{ marginBottom:28 }}>
        <div style={{ display:'flex', alignItems:'center', gap:12, marginBottom:5 }}>
          <div style={{ width:4, height:26, background:'linear-gradient(to bottom,#10b981,#06b6d4)', borderRadius:2, boxShadow:'0 0 10px rgba(16,185,129,0.5)' }} />
          <h1 style={{ margin:0, fontSize:'clamp(1.3rem,2.5vw,1.8rem)', fontWeight:800 }}>Refer & Earn</h1>
        </div>
        <p style={{ color:'var(--text-muted)', margin:'0 0 0 16px', fontSize:14 }}>Earn ₹100 wallet credit for every friend who books their first appointment</p>
      </div>

      {/* Stat cards */}
      <div style={{ display:'grid', gridTemplateColumns:'repeat(auto-fit,minmax(160px,1fr))', gap:14, marginBottom:24 }}>
        {STATS.map(s => (
          <div key={s.label}
            style={{ padding:22, borderRadius:16, position:'relative', overflow:'hidden', background:'rgba(14,20,32,0.85)', backdropFilter:'blur(18px)', border:`1px solid ${s.color}20`, transition:'all .28s', boxShadow:`0 0 16px ${s.color}10`, textAlign:'center' }}
            onMouseEnter={e => { e.currentTarget.style.transform='translateY(-3px)'; e.currentTarget.style.boxShadow=`0 0 28px ${s.color}20, 0 12px 28px rgba(0,0,0,0.35)`; }}
            onMouseLeave={e => { e.currentTarget.style.transform='none'; e.currentTarget.style.boxShadow=`0 0 16px ${s.color}10`; }}>
            <div style={{ position:'absolute', top:0, left:0, right:0, height:2, background:`linear-gradient(90deg,transparent,${s.color},transparent)` }} />
            <div style={{ fontSize:28, marginBottom:8, filter:`drop-shadow(0 0 8px ${s.color}60)` }}>{s.icon}</div>
            <div style={{ fontSize:'1.5rem', fontWeight:800, color:s.color, textShadow:`0 0 12px ${s.color}50` }}>{s.val}</div>
            <div style={{ fontSize:12, color:'rgba(255,255,255,0.4)', marginTop:4, fontWeight:500 }}>{s.label}</div>
          </div>
        ))}
      </div>

      {/* Referral code card */}
      <div style={{ borderRadius:18, background:'rgba(14,20,32,0.85)', backdropFilter:'blur(18px)', border:'1px solid rgba(16,185,129,0.25)', overflow:'hidden', marginBottom:18, boxShadow:'0 0 30px rgba(16,185,129,0.07)' }}>
        <div style={{ padding:'14px 22px', borderBottom:'1px solid rgba(16,185,129,0.1)', display:'flex', alignItems:'center', gap:9 }}>
          <div style={{ width:3, height:16, background:'#10b981', borderRadius:2 }} />
          <h3 style={{ margin:0, fontSize:15, fontWeight:700 }}>Your Referral Code</h3>
        </div>
        <div style={{ padding:'20px 22px', display:'flex', flexDirection:'column', gap:14 }}>
          {/* Code display */}
          <div style={{ display:'flex', gap:10, alignItems:'center' }}>
            <div style={{ flex:1, background:'rgba(16,185,129,0.06)', border:'1px solid rgba(16,185,129,0.25)', borderRadius:12, padding:'16px 20px', fontFamily:'monospace', fontSize:28, fontWeight:800, letterSpacing:6, color:'#10b981', textAlign:'center', textShadow:'0 0 20px rgba(16,185,129,0.4)' }}>
              {data.code || user?.referralCode || '—'}
            </div>
            <button onClick={copyCode}
              style={{ padding:'12px 18px', background:'rgba(16,185,129,0.1)', border:'1px solid rgba(16,185,129,0.3)', borderRadius:10, color:'#10b981', fontWeight:700, fontSize:13, cursor:'pointer', fontFamily:'inherit', whiteSpace:'nowrap', transition:'background .2s' }}
              onMouseEnter={e => e.currentTarget.style.background='rgba(16,185,129,0.2)'}
              onMouseLeave={e => e.currentTarget.style.background='rgba(16,185,129,0.1)'}>
              📋 Copy Code
            </button>
          </div>
          {/* Link row */}
          <div style={{ display:'flex', gap:10, alignItems:'center' }}>
            <input readOnly value={referralLink}
              style={{ flex:1, padding:'10px 14px', background:'rgba(8,14,28,0.7)', border:'1px solid rgba(255,255,255,0.08)', borderRadius:10, color:'rgba(255,255,255,0.5)', fontSize:12, fontFamily:'inherit', outline:'none' }}
              onClick={e => e.target.select()} />
            <button onClick={copyLink}
              style={{ padding:'10px 18px', background:'linear-gradient(135deg,#10b981,#059669)', border:'none', borderRadius:10, color:'#fff', fontWeight:700, fontSize:13, cursor:'pointer', fontFamily:'inherit', boxShadow:'0 4px 14px rgba(16,185,129,0.35)', whiteSpace:'nowrap' }}>
              🔗 Copy Link
            </button>
          </div>
          {/* Share buttons */}
          <div style={{ display:'flex', gap:10 }}>
            {[['whatsapp','💬 WhatsApp','#25D366'],['twitter','🐦 Twitter','#1DA1F2']].map(([p,l,c]) => (
              <button key={p} onClick={() => share(p)}
                style={{ flex:1, padding:'10px', background:`${c}12`, border:`1px solid ${c}30`, borderRadius:10, color:c, fontWeight:700, fontSize:13, cursor:'pointer', fontFamily:'inherit', transition:'background .2s' }}
                onMouseEnter={e => e.currentTarget.style.background=`${c}22`}
                onMouseLeave={e => e.currentTarget.style.background=`${c}12`}>
                {l}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* How it works */}
      <div style={{ borderRadius:16, background:'linear-gradient(135deg,rgba(99,102,241,0.07),rgba(16,185,129,0.05))', border:'1px solid rgba(99,102,241,0.2)', backdropFilter:'blur(12px)', padding:'20px 22px', marginBottom:18 }}>
        <div style={{ display:'flex', alignItems:'center', gap:9, marginBottom:16 }}>
          <div style={{ width:3, height:16, background:'#6366f1', borderRadius:2 }} />
          <h3 style={{ margin:0, fontSize:15, fontWeight:700 }}>How It Works</h3>
        </div>
        {[
          ['1️⃣','Share your unique link or code with friends'],
          ['2️⃣','They sign up and complete their first booking'],
          ['3️⃣','Your friend gets ₹100 off their first appointment'],
          ['4️⃣','You earn ₹100 credited instantly to your wallet'],
        ].map(([icon, text]) => (
          <div key={text} style={{ display:'flex', gap:12, alignItems:'center', fontSize:14, color:'rgba(255,255,255,0.65)', marginBottom:10 }}>
            <span style={{ fontSize:20, flexShrink:0 }}>{icon}</span>
            <span>{text}</span>
          </div>
        ))}
      </div>

      {/* Referral history */}
      <div style={{ borderRadius:16, background:'rgba(14,20,32,0.85)', border:'1px solid rgba(255,255,255,0.07)', backdropFilter:'blur(16px)', overflow:'hidden' }}>
        <div style={{ padding:'14px 20px', borderBottom:'1px solid rgba(255,255,255,0.05)', display:'flex', alignItems:'center', gap:8 }}>
          <div style={{ width:3, height:16, background:'#f59e0b', borderRadius:2 }} />
          <h3 style={{ margin:0, fontSize:14, fontWeight:700 }}>Referral History</h3>
        </div>
        {!data.referrals?.length ? (
          <div style={{ padding:'36px 24px', textAlign:'center', color:'var(--text-muted)', fontSize:14 }}>
            <div style={{ fontSize:36, marginBottom:10 }}>🎁</div>
            No referrals yet — share your link to start earning!
          </div>
        ) : (
          <table style={{ width:'100%', borderCollapse:'collapse' }}>
            <thead>
              <tr>
                {['Friend', 'Date', 'Status', 'Reward'].map(h => (
                  <th key={h} style={{ padding:'10px 16px', textAlign:'left', fontSize:10, fontWeight:800, letterSpacing:'1px', textTransform:'uppercase', color:'rgba(245,158,11,0.6)', borderBottom:'1px solid rgba(245,158,11,0.08)', background:'rgba(245,158,11,0.025)' }}>{h}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {data.referrals.map((r, i) => (
                <tr key={i}
                  style={{ borderBottom: i < data.referrals.length-1 ? '1px solid rgba(255,255,255,0.04)' : 'none', transition:'background .15s' }}
                  onMouseEnter={e => e.currentTarget.style.background='rgba(245,158,11,0.02)'}
                  onMouseLeave={e => e.currentTarget.style.background='transparent'}>
                  <td style={{ padding:'11px 16px', fontWeight:600, fontSize:13 }}>{r.friendName || 'User'}</td>
                  <td style={{ padding:'11px 16px', fontSize:12, color:'var(--text-muted)' }}>{formatDateTime(r.date)}</td>
                  <td style={{ padding:'11px 16px' }}>
                    <span style={{ fontSize:11, fontWeight:700, padding:'3px 10px', borderRadius:20, background: r.rewarded ? 'rgba(16,185,129,0.12)' : 'rgba(245,158,11,0.12)', color: r.rewarded ? '#10b981' : '#f59e0b', border: `1px solid ${r.rewarded ? 'rgba(16,185,129,0.25)' : 'rgba(245,158,11,0.25)'}` }}>
                      {r.rewarded ? '✓ Rewarded' : '⏳ Pending'}
                    </span>
                  </td>
                  <td style={{ padding:'11px 16px', fontWeight:700, color: r.rewarded ? '#10b981' : 'var(--text-muted)', fontSize:13 }}>
                    {r.rewarded ? formatCurrency(r.amount || 100) : '—'}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
    </div>
  );
};

export default ReferralPage;
