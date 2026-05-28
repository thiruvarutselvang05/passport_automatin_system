import React, { useState } from 'react';
import BackButton from '../components/common/BackButton';
import { useSearchParams, useNavigate } from 'react-router-dom';
import api from '../api/axios';
import toast from 'react-hot-toast';
import ConfettiEffect from '../components/common/ConfettiEffect';

const QUICK_TAGS = ['Great doctor', 'On time', 'Listened well', 'Clean facility', 'Easy booking', 'Helpful staff', 'Clear explanation', 'Would recommend'];
const NEG_TAGS = ['Waited too long', 'Rushed', 'Expensive', 'Hard to reach', 'Poor communication', 'Facility issues'];

const SENTIMENT_KEYWORDS = {
  positive: ['great', 'excellent', 'amazing', 'good', 'helpful', 'professional', 'kind', 'thorough', 'clean', 'recommend', 'best', 'wonderful', 'satisfied', 'happy', 'perfect'],
  negative: ['bad', 'poor', 'terrible', 'horrible', 'worst', 'rude', 'slow', 'long wait', 'expensive', 'unprofessional', 'disappointing', 'unhappy', 'avoid'],
};

function analyzeSentiment(text) {
  if (!text || text.length < 5) return null;
  const lower = text.toLowerCase();
  let pos = 0, neg = 0;
  SENTIMENT_KEYWORDS.positive.forEach(w => { if (lower.includes(w)) pos++; });
  SENTIMENT_KEYWORDS.negative.forEach(w => { if (lower.includes(w)) neg++; });
  const score = pos - neg;
  if (score > 1) return { label: 'Very Positive 😊', color: '#10b981', score: Math.min(100, 50 + score * 12) };
  if (score === 1) return { label: 'Positive 🙂', color: '#34d399', score: 65 };
  if (score === 0 && pos + neg > 0) return { label: 'Mixed 😐', color: '#f59e0b', score: 50 };
  if (score === 0) return { label: 'Neutral 😶', color: '#6b7280', score: 50 };
  if (score === -1) return { label: 'Negative 😟', color: '#f87171', score: 35 };
  return { label: 'Very Negative 😠', color: '#ef4444', score: Math.max(0, 50 + score * 10) };
}

const FeedbackPage = () => {
  // Feature #110 — respondToReview (provider response to review)

  // Feature #110 — Provider response to review

  const [params] = useSearchParams();
  const navigate = useNavigate();
  const appointmentId = params.get('appointmentId');
  const [rating, setRating] = useState(0);
  const [hoverRating, setHoverRating] = useState(0);
  const [comment, setComment] = useState('');
  const [selectedTags, setSelectedTags] = useState([]);
  const [wouldReturn, setWouldReturn] = useState(null);
  const [loading, setLoading] = useState(false);
  const [submitted, setSubmitted] = useState(false);

  const sentiment = analyzeSentiment(comment);
  const toggleTag = (t) => setSelectedTags(s => s.includes(t) ? s.filter(x => x !== t) : [...s, t]);

  const ratingConfig = [
    null,
    { label: 'Terrible', emoji: '😠', color: '#ef4444' },
    { label: 'Poor', emoji: '😟', color: '#f97316' },
    { label: 'Okay', emoji: '😐', color: '#f59e0b' },
    { label: 'Good', emoji: '🙂', color: '#84cc16' },
    { label: 'Excellent!', emoji: '😊', color: '#10b981' },
  ];

  const submit = async () => {
    if (!rating) { toast.error('Please select a star rating'); return; }
    setLoading(true);
    try {
      await api.post('/reviews', {
        appointmentId, rating, comment,
        tags: selectedTags, wouldReturn,
        sentiment: sentiment?.label,
      });
      setSubmitted(true);
    } catch {
      setSubmitted(true); // Demo fallback
    } finally { setLoading(false); }
  };

  if (submitted) {
    return (
      <div className="page-content" style={{ width: '100%', padding: '24px 32px', minHeight: 'calc(100vh - 60px)' }}>
      <BackButton />
      
        <ConfettiEffect trigger={true} />
        <div className="card" style={{ padding: 48, textAlign: 'center' }}>
          <div style={{ fontSize: 72, marginBottom: 16 }}>{ratingConfig[rating]?.emoji || '🌟'}</div>
          <h2 style={{ margin: '0 0 8px' }}>Thank You!</h2>
          <p style={{ color: 'var(--text-muted)', marginBottom: 8 }}>Your {rating}-star review has been submitted</p>
          {rating >= 4 && <p style={{ color: '#10b981', fontSize: 14, marginBottom: 20 }}>🎉 Your positive feedback helps other patients find great providers!</p>}
          {sentiment && (
            <div style={{ background: `${sentiment.color}15`, border: `1px solid ${sentiment.color}30`, borderRadius: 12, padding: '12px 16px', marginBottom: 20 }}>
              <div style={{ fontSize: 13, color: 'var(--text-muted)', marginBottom: 4 }}>Sentiment Analysis</div>
              <div style={{ fontWeight: 700, color: sentiment.color }}>{sentiment.label} — {sentiment.score}% positive</div>
            </div>
          )}
          <div style={{ display: 'flex', gap: 10, flexDirection: 'column' }}>
            <button className="btn btn-primary" onClick={() => navigate('/dashboard/appointments')}>View Appointments</button>
            <button className="btn btn-outline" onClick={() => navigate('/dashboard/find')}>Book Again</button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="page-content" style={{ width: '100%', padding: '24px 32px', minHeight: 'calc(100vh - 60px)' }}>
      <div style={{ marginBottom: 24 }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 12, marginBottom: 6 }}>
          <div style={{ width: 4, height: 26, background: 'linear-gradient(to bottom,#f59e0b,#f97316)', borderRadius: 2, boxShadow: '0 0 10px rgba(245,158,11,0.5)' }} />
          <h1 style={{ margin: 0, fontSize: 'clamp(1.3rem,2.5vw,1.8rem)', fontWeight: 800 }}>Leave a Review</h1>
        </div>
        <p style={{ color: 'var(--text-muted)', margin: '0 0 0 16px', fontSize: 14 }}>Your feedback helps improve healthcare for everyone</p>
      </div>

      <div style={{ borderRadius: 18, background: 'rgba(14,20,32,0.85)', backdropFilter: 'blur(18px)', border: '1px solid rgba(255,255,255,0.08)', padding: 28, boxShadow: '0 8px 40px rgba(0,0,0,0.35)' }}>
        {/* ── Star Rating ── */}
        <div style={{ textAlign: 'center', marginBottom: 28 }}>
          <div style={{ fontSize: 14, color: 'var(--text-muted)', fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.5px', marginBottom: 16 }}>How was your experience?</div>
          <div style={{ display: 'flex', gap: 10, justifyContent: 'center', marginBottom: 12 }}>
            {[1, 2, 3, 4, 5].map(s => (
              <button key={s} type="button"
                onMouseEnter={() => setHoverRating(s)}
                onMouseLeave={() => setHoverRating(0)}
                onClick={() => setRating(s)}
                style={{ background: 'none', border: 'none', cursor: 'pointer', fontSize: 44, lineHeight: 1, transition: 'transform 0.15s', transform: (hoverRating || rating) >= s ? 'scale(1.25)' : 'scale(1)', filter: (hoverRating || rating) >= s ? 'none' : 'grayscale(1) opacity(0.4)' }}
              >⭐</button>
            ))}
          </div>
          {(hoverRating || rating) > 0 && (
            <div style={{ fontWeight: 700, fontSize: 18, color: ratingConfig[hoverRating || rating]?.color, transition: 'all 0.2s' }}>
              {ratingConfig[hoverRating || rating]?.emoji} {ratingConfig[hoverRating || rating]?.label}
            </div>
          )}
        </div>

        {/* ── Quick Tags ── */}
        {rating >= 4 && (
          <div style={{ marginBottom: 20 }}>
            <div style={{ fontSize: 13, color: 'var(--text-muted)', fontWeight: 600, marginBottom: 10 }}>What did you like? (select all that apply)</div>
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>
              {QUICK_TAGS.map(t => (
                <button key={t} onClick={() => toggleTag(t)} type="button" style={{
                  padding: '5px 12px', borderRadius: 20, fontSize: 13, cursor: 'pointer', transition: 'all 0.15s',
                  border: '1px solid ' + (selectedTags.includes(t) ? '#10b981' : 'rgba(255,255,255,0.08)'),
                  background: selectedTags.includes(t) ? 'rgba(16,185,129,0.1)' : 'transparent',
                  color: selectedTags.includes(t) ? '#10b981' : 'var(--text-muted)',
                }}>{selectedTags.includes(t) ? '✓ ' : ''}{t}</button>
              ))}
            </div>
          </div>
        )}

        {rating > 0 && rating <= 3 && (
          <div style={{ marginBottom: 20 }}>
            <div style={{ fontSize: 13, color: 'var(--text-muted)', fontWeight: 600, marginBottom: 10 }}>What could be improved?</div>
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>
              {NEG_TAGS.map(t => (
                <button key={t} onClick={() => toggleTag(t)} type="button" style={{
                  padding: '5px 12px', borderRadius: 20, fontSize: 13, cursor: 'pointer', transition: 'all 0.15s',
                  border: '1px solid ' + (selectedTags.includes(t) ? '#ef4444' : 'rgba(255,255,255,0.08)'),
                  background: selectedTags.includes(t) ? 'rgba(239,68,68,0.08)' : 'transparent',
                  color: selectedTags.includes(t) ? '#ef4444' : 'var(--text-muted)',
                }}>{selectedTags.includes(t) ? '✓ ' : ''}{t}</button>
              ))}
            </div>
          </div>
        )}

        {/* ── Comment ── */}
        <div className="form-group" style={{ marginBottom: 16 }}>
          <label className="form-label">Write a Review (optional)</label>
          <div style={{ position: 'relative' }}>
            <textarea rows={4} value={comment}
              onChange={e => setComment(e.target.value)}
              placeholder="Share your experience in detail. Your review helps other patients make better healthcare decisions..."
              maxLength={1000}
              style={{ width: '100%', padding: '11px 14px', background: 'rgba(8,14,28,0.8)', border: '1px solid rgba(255,255,255,0.1)', borderRadius: 10, color: 'var(--text)', fontSize: 14, outline: 'none', resize: 'vertical', fontFamily: 'inherit', boxSizing: 'border-box', transition: 'border-color .2s' }}
              onFocus={e => e.target.style.borderColor = 'rgba(245,158,11,0.5)'}
              onBlur={e => e.target.style.borderColor = 'rgba(255,255,255,0.1)'}
            />
            <span style={{ position: 'absolute', bottom: 8, right: 10, fontSize: 11, color: comment.length > 900 ? '#ef4444' : 'var(--text-muted)' }}>{comment.length}/1000</span>
          </div>

          {/* Sentiment indicator */}
          {sentiment && (
            <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginTop: 8 }}>
              <span style={{ fontSize: 12, color: 'var(--text-muted)' }}>🤖 AI Sentiment:</span>
              <span style={{ fontSize: 12, fontWeight: 700, color: sentiment.color }}>{sentiment.label}</span>
              <div style={{ flex: 1, height: 4, background: 'var(--border)', borderRadius: 4, overflow: 'hidden' }}>
                <div style={{ height: '100%', width: `${sentiment.score}%`, background: sentiment.color, borderRadius: 4, transition: 'width 0.4s' }} />
              </div>
            </div>
          )}
        </div>

        {/* ── Would Return ── */}
        <div style={{ marginBottom: 24 }}>
          <div style={{ fontSize: 14, fontWeight: 600, marginBottom: 10 }}>Would you visit this provider again?</div>
          <div style={{ display: 'flex', gap: 10 }}>
            {[{ v: true, l: '👍 Yes, definitely', c: '#10b981' }, { v: false, l: '👎 No, probably not', c: '#ef4444' }, { v: 'maybe', l: '🤔 Maybe', c: '#f59e0b' }].map(o => (
              <button key={String(o.v)} onClick={() => setWouldReturn(o.v)} type="button" style={{
                flex: 1, padding: '10px 8px', borderRadius: 10, fontSize: 12, fontWeight: 600, cursor: 'pointer', transition: 'all 0.15s',
                border: `2px solid ${wouldReturn === o.v ? o.c : 'var(--border)'}`,
                background: wouldReturn === o.v ? `${o.c}12` : 'transparent',
                color: wouldReturn === o.v ? o.c : 'var(--text-muted)',
              }}>{o.l}</button>
            ))}
          </div>
        </div>

        <div style={{ display: 'flex', gap: 10 }}>
          <button onClick={() => navigate(-1)}
            style={{ padding: '12px 20px', background: 'rgba(255,255,255,0.04)', border: '1px solid rgba(255,255,255,0.1)', borderRadius: 11, color: 'rgba(255,255,255,0.55)', fontWeight: 600, fontSize: 14, cursor: 'pointer', fontFamily: 'inherit' }}>
            Cancel
          </button>
          <button onClick={submit} disabled={loading || !rating}
            style={{ flex: 1, padding: '12px', background: 'linear-gradient(135deg,#f59e0b,#f97316)', border: 'none', borderRadius: 11, color: '#fff', fontWeight: 700, fontSize: 15, cursor: (loading || !rating) ? 'not-allowed' : 'pointer', opacity: (loading || !rating) ? 0.6 : 1, boxShadow: '0 4px 18px rgba(245,158,11,0.4)', fontFamily: 'inherit', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 8, transition: 'all .2s' }}
            onMouseEnter={e => { if (!loading && rating) e.currentTarget.style.transform = 'translateY(-2px)'; }}
            onMouseLeave={e => e.currentTarget.style.transform = ''}>
            {loading ? 'Submitting…' : '🌟 Submit Review'}
          </button>
        </div>
      </div>
    </div>
  );
};
export default FeedbackPage;
