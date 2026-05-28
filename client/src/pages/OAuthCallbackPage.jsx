import React, { useEffect, useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import api from '../api/axios';

/**
 * OAuthCallbackPage
 *
 * The Spring Boot backend redirects here after a successful OAuth2 login:
 *   /oauth/callback?token=<JWT>&refreshToken=<RT>&userId=<id>
 *
 * We store the tokens, fetch the user profile, then redirect to the
 * correct role dashboard.
 */
const OAuthCallbackPage = () => {
  const [searchParams] = useSearchParams();
  const [error, setError] = useState('');
  const navigate = useNavigate();
  const { updateUser } = useAuth();

  useEffect(() => {
    const token        = searchParams.get('token')        || searchParams.get('accessToken');
    const refreshToken = searchParams.get('refreshToken') || searchParams.get('refresh_token');
    const errorParam   = searchParams.get('error');

    if (errorParam) {
      setError(decodeURIComponent(errorParam));
      return;
    }

    if (!token) {
      setError('No authentication token received from provider.');
      return;
    }

    // Persist tokens
    localStorage.setItem('accessToken', token);
    if (refreshToken) localStorage.setItem('refreshToken', refreshToken);

    // Fetch profile from backend
    api.get('/auth/me')
      .then(res => {
        const user = res.data;
        updateUser(user);

        // Honour the role the user selected on the login page (if stored)
        const intendedRole = sessionStorage.getItem('oauth_intended_role');
        sessionStorage.removeItem('oauth_intended_role');

        const role = user.role || intendedRole || 'USER';
        if (role === 'ADMIN')    navigate('/admin',    { replace: true });
        else if (role === 'PROVIDER') navigate('/provider', { replace: true });
        else                     navigate('/dashboard', { replace: true });
      })
      .catch(() => {
        localStorage.removeItem('accessToken');
        localStorage.removeItem('refreshToken');
        setError('Failed to load your profile. Please try again.');
      });
  }, []); // eslint-disable-line react-hooks/exhaustive-deps

  if (error) {
    return (
      <div style={{
        minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center',
        background: 'var(--bg)', flexDirection: 'column', gap: 20, padding: 24,
      }}>
        <div style={{ fontSize: 56 }}>⚠️</div>
        <h2 style={{ color: 'var(--text)', textAlign: 'center' }}>OAuth Login Failed</h2>
        <p style={{ color: 'var(--text-muted)', textAlign: 'center', maxWidth: 400, fontSize: 14 }}>
          {error}
        </p>
        <button
          className="btn btn-primary"
          onClick={() => navigate('/login', { replace: true })}
        >
          ← Back to Login
        </button>
      </div>
    );
  }

  return (
    <div style={{
      minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center',
      background: 'var(--bg)', flexDirection: 'column', gap: 20,
    }}>
      <div style={{
        width: 56, height: 56, border: '4px solid var(--border)',
        borderTopColor: 'var(--primary)', borderRadius: '50%',
        animation: 'spin 0.8s linear infinite',
      }} />
      <p style={{ color: 'var(--text-muted)', fontSize: 15 }}>
        Completing sign-in, please wait…
      </p>
    </div>
  );
};

export default OAuthCallbackPage;
