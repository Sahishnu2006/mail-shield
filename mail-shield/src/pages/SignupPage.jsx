import { useState } from 'react';
import { Shield, Eye, EyeOff, ArrowRight, Loader, Check } from 'lucide-react';
import { useAuth } from '../context/AuthContext';

function GoogleIcon() {
  return (
    <svg width="18" height="18" viewBox="0 0 18 18" fill="none" xmlns="http://www.w3.org/2000/svg">
      <path d="M17.64 9.205c0-.639-.057-1.252-.164-1.841H9v3.481h4.844a4.14 4.14 0 0 1-1.796 2.716v2.259h2.908c1.702-1.567 2.684-3.875 2.684-6.615z" fill="#4285F4"/>
      <path d="M9 18c2.43 0 4.467-.806 5.956-2.18l-2.908-2.259c-.806.54-1.837.86-3.048.86-2.344 0-4.328-1.584-5.036-3.711H.957v2.332A8.997 8.997 0 0 0 9 18z" fill="#34A853"/>
      <path d="M3.964 10.71A5.41 5.41 0 0 1 3.682 9c0-.593.102-1.17.282-1.71V4.958H.957A8.996 8.996 0 0 0 0 9c0 1.452.348 2.827.957 4.042l3.007-2.332z" fill="#FBBC05"/>
      <path d="M9 3.58c1.321 0 2.508.454 3.44 1.345l2.582-2.58C13.463.891 11.426 0 9 0A8.997 8.997 0 0 0 .957 4.958L3.964 7.29C4.672 5.163 6.656 3.58 9 3.58z" fill="#EA4335"/>
    </svg>
  );
}

function PasswordStrength({ password }) {
  const checks = [
    { label: '8+ characters', ok: password.length >= 8 },
    { label: 'Uppercase letter', ok: /[A-Z]/.test(password) },
    { label: 'Number', ok: /\d/.test(password) },
  ];
  if (!password) return null;
  return (
    <div style={{ display: 'flex', gap: 10, marginTop: 6 }}>
      {checks.map(c => (
        <div key={c.label} style={{ display: 'flex', alignItems: 'center', gap: 4 }}>
          <div style={{
            width: 14, height: 14, borderRadius: '50%',
            background: c.ok ? 'var(--green-dim)' : 'var(--bg-card)',
            border: `1px solid ${c.ok ? 'var(--green)' : 'var(--border)'}`,
            display: 'flex', alignItems: 'center', justifyContent: 'center',
          }}>
            {c.ok && <Check size={8} color="var(--green)" />}
          </div>
          <span style={{ fontSize: 10, color: c.ok ? 'var(--green)' : 'var(--txt-muted)' }}>{c.label}</span>
        </div>
      ))}
    </div>
  );
}

export default function SignupPage({ onGoLogin }) {
  const { signup, loginWithGoogle } = useAuth();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirm, setConfirm] = useState('');
  const [showPass, setShowPass] = useState(false);
  const [loading, setLoading] = useState(false);
  const [googleLoading, setGoogleLoading] = useState(false);
  const [error, setError] = useState('');
  const [focused, setFocused] = useState('');

  async function handleSignup(e) {
    e.preventDefault();
    if (!email || !password || !confirm) { setError('Please fill in all fields.'); return; }
    if (password !== confirm) { setError('Passwords do not match.'); return; }
    if (password.length < 8) { setError('Password must be at least 8 characters.'); return; }
    setError('');
    setLoading(true);
    await signup(email, password);
    setLoading(false);
  }

  async function handleGoogle() {
    setGoogleLoading(true);
    await loginWithGoogle();
    setGoogleLoading(false);
  }

  return (
    <div style={{
      minHeight: '100vh',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      background: 'var(--bg-base)',
      padding: 20,
      position: 'relative',
      overflow: 'hidden',
    }}>
      {/* Background grid */}
      <div style={{
        position: 'absolute',
        inset: 0,
        backgroundImage: `linear-gradient(var(--border) 1px, transparent 1px), linear-gradient(90deg, var(--border) 1px, transparent 1px)`,
        backgroundSize: '48px 48px',
        opacity: 0.4,
      }} />
      {/* Glow orb */}
      <div style={{
        position: 'absolute',
        top: '20%',
        left: '50%',
        transform: 'translateX(-50%)',
        width: 400,
        height: 400,
        borderRadius: '50%',
        background: 'radial-gradient(circle, rgba(0,212,170,0.07) 0%, transparent 70%)',
        pointerEvents: 'none',
      }} />

      <div style={{
        width: '100%',
        maxWidth: 420,
        position: 'relative',
        zIndex: 1,
        animation: 'authFadeIn 0.3s ease forwards',
      }}>
        {/* Logo */}
        <div style={{ textAlign: 'center', marginBottom: 28 }}>
          <div style={{
            width: 52,
            height: 52,
            borderRadius: 14,
            background: 'var(--teal-dim)',
            border: '1px solid rgba(0,212,170,0.3)',
            display: 'inline-flex',
            alignItems: 'center',
            justifyContent: 'center',
            marginBottom: 12,
            boxShadow: '0 0 24px rgba(0,212,170,0.15)',
          }}>
            <Shield size={24} color="var(--teal)" />
          </div>
          <div style={{ fontFamily: 'var(--font-mono)', fontSize: 22, fontWeight: 700, color: 'var(--txt-primary)', letterSpacing: '-0.03em' }}>
            MailShield
          </div>
          <div style={{ fontSize: 13, color: 'var(--txt-muted)', marginTop: 4 }}>Create your free account</div>
        </div>

        {/* Card */}
        <div style={{
          background: 'var(--bg-surface)',
          border: '1px solid var(--border)',
          borderRadius: 'var(--radius-lg)',
          padding: '28px 28px 24px',
          boxShadow: 'var(--shadow-card)',
        }}>

          {/* Google */}
          <button
            onClick={handleGoogle}
            disabled={googleLoading}
            style={{
              width: '100%',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              gap: 10,
              padding: '11px 16px',
              borderRadius: 'var(--radius-md)',
              background: 'var(--bg-card)',
              border: '1px solid var(--border)',
              color: 'var(--txt-primary)',
              fontSize: 13,
              fontWeight: 500,
              cursor: googleLoading ? 'not-allowed' : 'pointer',
              transition: 'all 0.15s',
              marginBottom: 20,
              opacity: googleLoading ? 0.7 : 1,
            }}
            onMouseEnter={e => { if (!googleLoading) { e.currentTarget.style.borderColor = 'rgba(255,255,255,0.15)'; e.currentTarget.style.background = 'var(--bg-hover)'; } }}
            onMouseLeave={e => { e.currentTarget.style.borderColor = 'var(--border)'; e.currentTarget.style.background = 'var(--bg-card)'; }}
          >
            {googleLoading ? <Loader size={16} style={{ animation: 'spin 0.8s linear infinite' }} /> : <GoogleIcon />}
            {googleLoading ? 'Connecting…' : 'Sign up with Google'}
          </button>

          {/* Divider */}
          <div style={{ display: 'flex', alignItems: 'center', gap: 12, marginBottom: 20 }}>
            <div style={{ flex: 1, height: 1, background: 'var(--border)' }} />
            <span style={{ fontSize: 11, color: 'var(--txt-muted)', fontFamily: 'var(--font-mono)', letterSpacing: '0.06em' }}>OR</span>
            <div style={{ flex: 1, height: 1, background: 'var(--border)' }} />
          </div>

          {/* Form */}
          <form onSubmit={handleSignup} style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
            <Field
              label="Email address"
              type="email"
              value={email}
              onChange={setEmail}
              placeholder="you@example.com"
              focused={focused === 'email'}
              onFocus={() => setFocused('email')}
              onBlur={() => setFocused('')}
            />

            <div>
              <label style={{ display: 'block', fontSize: 12, color: 'var(--txt-secondary)', fontWeight: 500, marginBottom: 6 }}>
                Password
              </label>
              <div style={{
                display: 'flex',
                alignItems: 'center',
                background: 'var(--bg-card)',
                border: `1px solid ${focused === 'pass' ? 'var(--teal)' : 'var(--border)'}`,
                borderRadius: 'var(--radius-sm)',
                transition: 'border-color 0.15s',
                boxShadow: focused === 'pass' ? '0 0 0 3px rgba(0,212,170,0.08)' : 'none',
              }}>
                <input
                  type={showPass ? 'text' : 'password'}
                  value={password}
                  onChange={e => setPassword(e.target.value)}
                  placeholder="Create a strong password"
                  onFocus={() => setFocused('pass')}
                  onBlur={() => setFocused('')}
                  style={{ flex: 1, background: 'none', border: 'none', outline: 'none', padding: '10px 12px', color: 'var(--txt-primary)', fontSize: 13, fontFamily: 'var(--font-sans)' }}
                />
                <button type="button" onClick={() => setShowPass(s => !s)} style={{ padding: '0 12px', background: 'none', border: 'none', cursor: 'pointer', color: 'var(--txt-muted)' }}>
                  {showPass ? <EyeOff size={14} /> : <Eye size={14} />}
                </button>
              </div>
              <PasswordStrength password={password} />
            </div>

            <div>
              <label style={{ display: 'block', fontSize: 12, color: 'var(--txt-secondary)', fontWeight: 500, marginBottom: 6 }}>
                Confirm password
              </label>
              <input
                type="password"
                value={confirm}
                onChange={e => setConfirm(e.target.value)}
                placeholder="Repeat your password"
                onFocus={() => setFocused('confirm')}
                onBlur={() => setFocused('')}
                style={{
                  width: '100%',
                  background: 'var(--bg-card)',
                  border: `1px solid ${
                    confirm && confirm !== password ? 'var(--red)' :
                    focused === 'confirm' ? 'var(--teal)' : 'var(--border)'
                  }`,
                  borderRadius: 'var(--radius-sm)',
                  padding: '10px 12px',
                  color: 'var(--txt-primary)',
                  fontSize: 13,
                  outline: 'none',
                  fontFamily: 'var(--font-sans)',
                  transition: 'border-color 0.15s',
                  boxSizing: 'border-box',
                }}
              />
            </div>

            {error && (
              <div style={{ fontSize: 12, color: 'var(--red)', background: 'var(--red-dim)', padding: '8px 12px', borderRadius: 6, border: '1px solid rgba(239,68,68,0.2)' }}>
                {error}
              </div>
            )}

            <button
              type="submit"
              disabled={loading}
              style={{
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                gap: 8,
                padding: '11px 16px',
                borderRadius: 'var(--radius-md)',
                background: loading ? 'var(--teal-dim)' : 'var(--teal)',
                color: loading ? 'var(--teal)' : '#000',
                fontSize: 13,
                fontWeight: 600,
                cursor: loading ? 'not-allowed' : 'pointer',
                border: 'none',
                transition: 'all 0.15s',
                marginTop: 2,
              }}
              onMouseEnter={e => { if (!loading) e.currentTarget.style.filter = 'brightness(1.1)'; }}
              onMouseLeave={e => { e.currentTarget.style.filter = 'none'; }}
            >
              {loading ? <Loader size={15} style={{ animation: 'spin 0.8s linear infinite' }} /> : <ArrowRight size={15} />}
              {loading ? 'Creating account…' : 'Create account'}
            </button>
          </form>

          {/* Terms */}
          <p style={{ marginTop: 16, fontSize: 11, color: 'var(--txt-muted)', textAlign: 'center', lineHeight: 1.6 }}>
            By signing up, you agree to our{' '}
            <span style={{ color: 'var(--teal)', cursor: 'pointer' }}>Terms of Service</span> and{' '}
            <span style={{ color: 'var(--teal)', cursor: 'pointer' }}>Privacy Policy</span>
          </p>
        </div>

        {/* Login link */}
        <p style={{ textAlign: 'center', marginTop: 18, fontSize: 13, color: 'var(--txt-muted)' }}>
          Already have an account?{' '}
          <button
            onClick={onGoLogin}
            style={{ background: 'none', border: 'none', color: 'var(--teal)', cursor: 'pointer', fontSize: 13, fontWeight: 500, padding: 0 }}
          >
            Sign in
          </button>
        </p>
      </div>

      <style>{`
        @keyframes authFadeIn { from{opacity:0;transform:translateY(16px)} to{opacity:1;transform:translateY(0)} }
        @keyframes spin { from{transform:rotate(0deg)} to{transform:rotate(360deg)} }
      `}</style>
    </div>
  );
}

function Field({ label, type, value, onChange, placeholder, focused, onFocus, onBlur }) {
  return (
    <div>
      <label style={{ display: 'block', fontSize: 12, color: 'var(--txt-secondary)', fontWeight: 500, marginBottom: 6 }}>
        {label}
      </label>
      <input
        type={type}
        value={value}
        onChange={e => onChange(e.target.value)}
        placeholder={placeholder}
        onFocus={onFocus}
        onBlur={onBlur}
        style={{
          width: '100%',
          background: 'var(--bg-card)',
          border: `1px solid ${focused ? 'var(--teal)' : 'var(--border)'}`,
          borderRadius: 'var(--radius-sm)',
          padding: '10px 12px',
          color: 'var(--txt-primary)',
          fontSize: 13,
          outline: 'none',
          fontFamily: 'var(--font-sans)',
          transition: 'border-color 0.15s',
          boxSizing: 'border-box',
        }}
      />
    </div>
  );
}
