import { useState, useEffect } from 'react';
import { Inbox, Mail, Flag, RefreshCw, Shield, LogOut, ShieldAlert } from 'lucide-react';
import { useAuth } from '../context/AuthContext';

const NAV = [
  { id: 'inbox',      icon: Inbox,       label: 'Inbox',      count: 0 },
  { id: 'opened',     icon: Mail,        label: 'Opened',     count: 0 },
  { id: 'flagged',    icon: Flag,        label: 'Flagged',    count: 0 },
  { id: 'quarantine', icon: ShieldAlert, label: 'Quarantine', count: 0, danger: true },
];

export default function Sidebar({ active, onSelect, onClearCache }) {
  const { user, logout } = useAuth();
  const [clearing, setClearing] = useState(false);
  const [quarantineCount, setQuarantineCount] = useState(0);

  useEffect(() => {
    fetchQuarantineCount();
  }, []);

  function fetchQuarantineCount() {
    fetch('http://127.0.0.1:8000/quarantine')
      .then(res => res.json())
      .then(data => setQuarantineCount(data.emails?.length || 0))
      .catch(() => {});
  }

  function handleClear() {
    setClearing(true);
    setTimeout(() => { setClearing(false); onClearCache?.(); }, 1200);
  }

  const avatarBg = user?.isGoogle
    ? 'linear-gradient(135deg, #4285F4, #34A853)'
    : 'linear-gradient(135deg, var(--teal), #0099ff)';

  const navWithCounts = NAV.map(item =>
    item.id === 'quarantine' ? { ...item, count: quarantineCount } : item
  );

  return (
    <aside style={{
      width: 220, flexShrink: 0,
      background: 'var(--bg-surface)',
      borderRight: '1px solid var(--border)',
      display: 'flex', flexDirection: 'column', height: '100%',
    }}>
      <div style={{ padding: '20px 18px 16px', borderBottom: '1px solid var(--border)', display: 'flex', alignItems: 'center', gap: 10 }}>
        <div style={{ width: 34, height: 34, borderRadius: 8, background: 'var(--teal-dim)', border: '1px solid rgba(0,212,170,0.3)', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
          <Shield size={17} color="var(--teal)" />
        </div>
        <div>
          <div style={{ fontFamily: 'var(--font-mono)', fontWeight: 700, fontSize: 14, color: 'var(--txt-primary)', letterSpacing: '-0.02em' }}>MailShield</div>
          <div style={{ fontSize: 10, color: 'var(--txt-muted)', fontFamily: 'var(--font-mono)', letterSpacing: '0.08em' }}>THREAT INTEL</div>
        </div>
      </div>

      <nav style={{ padding: '10px 8px', flex: 1, overflowY: 'auto' }}>
        <div style={{ fontSize: 10, fontFamily: 'var(--font-mono)', color: 'var(--txt-muted)', letterSpacing: '0.1em', padding: '6px 10px 8px', marginTop: 4 }}>MAILBOX</div>
        {navWithCounts.map(item => {
          const isActive = active === item.id;
          const isDanger = item.danger && item.count > 0;
          return (
            <button key={item.id} onClick={() => onSelect(item.id)}
              style={{
                width: '100%', display: 'flex', alignItems: 'center', gap: 10,
                padding: '9px 10px', borderRadius: 'var(--radius-sm)',
                background: isActive ? (isDanger ? 'var(--red-dim)' : 'var(--teal-dim)') : 'transparent',
                color: isActive ? (isDanger ? 'var(--red)' : 'var(--teal)') : isDanger ? 'var(--red)' : 'var(--txt-secondary)',
                border: isActive ? `1px solid ${isDanger ? 'var(--red)' : 'var(--border-active)'}` : '1px solid transparent',
                fontSize: 13, fontWeight: 500, cursor: 'pointer', marginBottom: 2,
                transition: 'all 0.15s', justifyContent: 'flex-start',
              }}
              onMouseEnter={e => { if (!isActive) { e.currentTarget.style.background = 'var(--bg-hover)'; e.currentTarget.style.color = isDanger ? 'var(--red)' : 'var(--txt-primary)'; } }}
              onMouseLeave={e => { if (!isActive) { e.currentTarget.style.background = 'transparent'; e.currentTarget.style.color = isDanger ? 'var(--red)' : 'var(--txt-secondary)'; } }}
            >
              <item.icon size={15} />
              <span style={{ flex: 1, textAlign: 'left' }}>{item.label}</span>
              {item.count > 0 && (
                <span style={{
                  fontSize: 10, fontFamily: 'var(--font-mono)',
                  background: isActive
                    ? (isDanger ? 'rgba(255,80,80,0.15)' : 'rgba(0,212,170,0.12)')
                    : isDanger ? 'var(--red-dim)' : 'var(--bg-card)',
                  color: isActive
                    ? (isDanger ? 'var(--red)' : 'var(--teal)')
                    : isDanger ? 'var(--red)' : 'var(--txt-muted)',
                  padding: '1px 6px', borderRadius: 99, minWidth: 20, textAlign: 'center',
                  border: isDanger ? '1px solid var(--red)30' : 'none',
                }}>
                  {item.count}
                </span>
              )}
            </button>
          );
        })}
      </nav>

      <div style={{ padding: '10px 8px 16px', borderTop: '1px solid var(--border)', display: 'flex', flexDirection: 'column', gap: 4 }}>
        <button onClick={handleClear}
          style={{ width: '100%', display: 'flex', alignItems: 'center', gap: 9, padding: '8px 10px', borderRadius: 'var(--radius-sm)', background: 'transparent', color: 'var(--txt-secondary)', fontSize: 12, cursor: 'pointer', transition: 'all 0.15s', border: '1px solid transparent' }}
          onMouseEnter={e => { e.currentTarget.style.background = 'var(--bg-hover)'; e.currentTarget.style.color = 'var(--txt-primary)'; }}
          onMouseLeave={e => { e.currentTarget.style.background = 'transparent'; e.currentTarget.style.color = 'var(--txt-secondary)'; }}
        >
          <RefreshCw size={13} style={{ animation: clearing ? 'spin 0.8s linear infinite' : 'none' }} />
          {clearing ? 'Clearing…' : 'Clear Cache'}
        </button>

        <div style={{ marginTop: 4, padding: '10px', borderRadius: 'var(--radius-sm)', background: 'var(--bg-card)', border: '1px solid var(--border)', display: 'flex', alignItems: 'center', gap: 8 }}>
          <div style={{ width: 30, height: 30, borderRadius: '50%', background: avatarBg, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 12, fontWeight: 700, color: '#fff', flexShrink: 0, boxShadow: '0 0 0 2px rgba(0,212,170,0.2)' }}>
            {user?.avatar || 'U'}
          </div>
          <div style={{ flex: 1, minWidth: 0 }}>
            <div style={{ fontSize: 12, fontWeight: 500, color: 'var(--txt-primary)', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
              {user?.email || 'user@domain.com'}
            </div>
            <div style={{ fontSize: 10, color: 'var(--txt-muted)', marginTop: 1 }}>{user?.plan || 'Free plan'}</div>
          </div>
          <button onClick={logout} title="Sign out"
            style={{ background: 'none', border: 'none', cursor: 'pointer', color: 'var(--txt-muted)', display: 'flex', alignItems: 'center', justifyContent: 'center', padding: 4, borderRadius: 4, flexShrink: 0, transition: 'all 0.15s' }}
            onMouseEnter={e => { e.currentTarget.style.color = 'var(--red)'; e.currentTarget.style.background = 'var(--red-dim)'; }}
            onMouseLeave={e => { e.currentTarget.style.color = 'var(--txt-muted)'; e.currentTarget.style.background = 'none'; }}
          >
            <LogOut size={13} />
          </button>
        </div>
      </div>

      <style>{`@keyframes spin { from{transform:rotate(0deg)} to{transform:rotate(360deg)} }`}</style>
    </aside>
  );
}