import { useState, useEffect } from 'react';
import { Search, SlidersHorizontal, RefreshCw } from 'lucide-react';
import ThreatBadge from './ThreatBadge';

export default function MailList({ folder, onSelectMail }) {
  const [search, setSearch] = useState('');
  const [scanning, setScanning] = useState(null);
  const [mails, setMails] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    fetchEmails();
  }, [folder]);

  function fetchEmails() {
    setLoading(true);
    setError(null);

    const url = folder === 'quarantine'
      ? 'http://127.0.0.1:8000/quarantine'
      : 'http://127.0.0.1:8000/emails?limit=20';

    fetch(url)
      .then(res => res.json())
      .then(data => {
        setMails(data.emails || []);
        setLoading(false);
      })
      .catch(() => {
        setError('Failed to connect to backend');
        setLoading(false);
      });
  }

  function normalizeMail(m) {
    return {
      ...m,
      fromName: (m.sender || '').split('<')[0].trim() || 'Unknown',
      from: m.sender || '',
      time: m.date ? new Date(m.date).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) : '',
      preview: m.body_text ? m.body_text.slice(0, 100) : '',
      threat: m.scan?.verdict === 'blocked' ? 'high' : m.scan?.score > 1 ? 'medium' : 'safe',
      opened: false,
      flagged: false,
    };
  }

  const normalizedMails = mails.map(normalizeMail);

  const filteredMails = normalizedMails.filter(m => {
    if (folder === 'opened') return m.opened;
    if (folder === 'flagged') return m.flagged;
    return true;
  }).filter(m =>
    m.subject?.toLowerCase().includes(search.toLowerCase()) ||
    m.from?.toLowerCase().includes(search.toLowerCase())
  );

  function handleScan(e, mail) {
    e.stopPropagation();
    setScanning(mail.id);
    setTimeout(() => { setScanning(null); onSelectMail(mail); }, 1400);
  }

  const folderLabel = folder === 'inbox' ? 'Inbox'
    : folder === 'opened' ? 'Opened'
    : folder === 'flagged' ? 'Flagged'
    : '🚨 Quarantine';

  return (
    <div style={{
      width: 340, flexShrink: 0,
      borderRight: '1px solid var(--border)',
      display: 'flex', flexDirection: 'column', height: '100%',
      background: 'var(--bg-surface)',
    }}>
      {/* Header */}
      <div style={{ padding: '18px 16px 12px', borderBottom: '1px solid var(--border)' }}>
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 12 }}>
          <h2 style={{ fontFamily: 'var(--font-mono)', fontSize: 13, fontWeight: 600, color: folder === 'quarantine' ? 'var(--red)' : 'var(--txt-primary)', letterSpacing: '0.06em', textTransform: 'uppercase' }}>
            {folderLabel}
          </h2>
          <div style={{ display: 'flex', gap: 6 }}>
            <IconBtn icon={SlidersHorizontal} />
            <IconBtn icon={RefreshCw} onClick={fetchEmails} />
          </div>
        </div>

        {/* Search */}
        <div style={{
          display: 'flex', alignItems: 'center', gap: 8,
          background: 'var(--bg-card)', border: '1px solid var(--border)',
          borderRadius: 'var(--radius-sm)', padding: '7px 10px', transition: 'border-color 0.15s',
        }}>
          <Search size={13} color="var(--txt-muted)" />
          <input
            value={search}
            onChange={e => setSearch(e.target.value)}
            placeholder="Search emails..."
            style={{ background: 'none', border: 'none', outline: 'none', color: 'var(--txt-primary)', fontSize: 12, flex: 1, fontFamily: 'var(--font-sans)' }}
          />
        </div>

        {/* Stats row */}
        <div style={{ display: 'flex', gap: 12, marginTop: 10 }}>
          {[
            { label: 'Total',   val: filteredMails.length,                              color: 'var(--txt-secondary)' },
            { label: 'Threats', val: filteredMails.filter(m => m.threat !== 'safe').length, color: 'var(--red)'           },
            { label: 'Clean',   val: filteredMails.filter(m => m.threat === 'safe').length, color: 'var(--green)'         },
          ].map(s => (
            <div key={s.label} style={{ flex: 1, background: 'var(--bg-card)', borderRadius: 6, padding: '6px 8px', border: '1px solid var(--border)' }}>
              <div style={{ fontSize: 16, fontFamily: 'var(--font-mono)', fontWeight: 700, color: s.color }}>{s.val}</div>
              <div style={{ fontSize: 10, color: 'var(--txt-muted)', marginTop: 1 }}>{s.label}</div>
            </div>
          ))}
        </div>
      </div>

      {/* Mail Items */}
      <div style={{ flex: 1, overflowY: 'auto' }}>
        {loading && (
          <div style={{ padding: 32, textAlign: 'center', color: 'var(--txt-muted)', fontSize: 13 }}>
            {folder === 'quarantine' ? 'Loading quarantine...' : 'Scanning inbox...'}
          </div>
        )}
        {error && (
          <div style={{ padding: 32, textAlign: 'center', color: 'var(--red)', fontSize: 13 }}>{error}</div>
        )}
        {!loading && !error && filteredMails.length === 0 && (
          <div style={{ padding: 32, textAlign: 'center', color: 'var(--txt-muted)', fontSize: 13 }}>
            {folder === 'quarantine' ? '✅ No threats in quarantine' : 'No emails found'}
          </div>
        )}
        {!loading && filteredMails.map((mail, i) => (
          <MailItem
            key={mail.id}
            mail={mail}
            scanning={scanning === mail.id}
            onOpen={() => onSelectMail(mail)}
            onScan={e => handleScan(e, mail)}
            delay={i * 40}
          />
        ))}
      </div>
    </div>
  );
}

function MailItem({ mail, scanning, onOpen, onScan, delay }) {
  const threatColors = { high: 'var(--red)', medium: 'var(--amber)', safe: 'var(--green)' };

  return (
    <div
      onClick={onOpen}
      className="animate-in"
      style={{ padding: '12px 14px', borderBottom: '1px solid var(--border)', cursor: 'pointer', position: 'relative', transition: 'background 0.12s', animationDelay: `${delay}ms` }}
      onMouseEnter={e => e.currentTarget.style.background = 'var(--bg-hover)'}
      onMouseLeave={e => e.currentTarget.style.background = 'transparent'}
    >
      <div style={{ position: 'absolute', left: 0, top: 0, bottom: 0, width: 3, background: threatColors[mail.threat], borderRadius: '0 2px 2px 0', opacity: mail.threat === 'safe' ? 0.3 : 0.8 }} />

      <div style={{ paddingLeft: 8 }}>
        <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', gap: 6, marginBottom: 4 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 6, minWidth: 0 }}>
            <div style={{ width: 28, height: 28, borderRadius: '50%', background: `${threatColors[mail.threat]}20`, border: `1px solid ${threatColors[mail.threat]}40`, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 11, fontWeight: 700, color: threatColors[mail.threat], flexShrink: 0 }}>
              {(mail.fromName || '?').charAt(0).toUpperCase()}
            </div>
            <div style={{ minWidth: 0 }}>
              <div style={{ fontSize: 12, fontWeight: 600, color: 'var(--txt-primary)', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{mail.fromName}</div>
              <div style={{ fontSize: 10, color: 'var(--txt-muted)', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{mail.from}</div>
            </div>
          </div>
          <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'flex-end', gap: 3, flexShrink: 0 }}>
            <span style={{ fontSize: 10, color: 'var(--txt-muted)', fontFamily: 'var(--font-mono)' }}>{mail.time}</span>
            <ThreatBadge level={mail.threat} />
          </div>
        </div>

        <div style={{ fontSize: 12, fontWeight: 500, color: 'var(--txt-primary)', marginBottom: 3, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{mail.subject}</div>
        <div style={{ fontSize: 11, color: 'var(--txt-muted)', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap', lineHeight: 1.4 }}>{mail.preview}</div>

        <div style={{ marginTop: 8, display: 'flex', gap: 6 }}>
          <button onClick={onScan} style={{ display: 'inline-flex', alignItems: 'center', gap: 5, padding: '4px 10px', borderRadius: 99, fontSize: 10, fontFamily: 'var(--font-mono)', fontWeight: 600, background: scanning ? 'var(--teal-dim)' : 'var(--bg-card)', color: scanning ? 'var(--teal)' : 'var(--txt-secondary)', border: `1px solid ${scanning ? 'var(--teal)40' : 'var(--border)'}`, cursor: 'pointer', transition: 'all 0.15s' }}>
            <RefreshCw size={10} style={{ animation: scanning ? 'spin 0.7s linear infinite' : 'none' }} />
            {scanning ? 'SCANNING...' : 'ANALYSE'}
          </button>
          {mail.attachments?.length > 0 && (
            <span style={{ fontSize: 10, padding: '4px 8px', borderRadius: 99, background: 'var(--bg-card)', color: 'var(--txt-muted)', border: '1px solid var(--border)', fontFamily: 'var(--font-mono)' }}>
              {mail.attachments.length} attachment{mail.attachments.length > 1 ? 's' : ''}
            </span>
          )}
        </div>
      </div>
      <style>{`@keyframes spin { from{transform:rotate(0deg)} to{transform:rotate(360deg)} }`}</style>
    </div>
  );
}

function IconBtn({ icon: Icon, onClick }) {
  return (
    <button onClick={onClick} style={{ width: 30, height: 30, display: 'flex', alignItems: 'center', justifyContent: 'center', background: 'var(--bg-card)', border: '1px solid var(--border)', borderRadius: 6, color: 'var(--txt-secondary)', cursor: 'pointer', transition: 'all 0.15s' }}
      onMouseEnter={e => { e.currentTarget.style.borderColor = 'var(--border-active)'; e.currentTarget.style.color = 'var(--teal)'; }}
      onMouseLeave={e => { e.currentTarget.style.borderColor = 'var(--border)'; e.currentTarget.style.color = 'var(--txt-secondary)'; }}
    >
      <Icon size={13} />
    </button>
  );
}