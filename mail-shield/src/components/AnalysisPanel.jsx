import { ShieldCheck, ShieldAlert, ShieldX, Activity, Globe, AlertTriangle, CheckCircle, XCircle } from 'lucide-react';

function ScoreGauge({ score }) {
  const color = score > 70 ? 'var(--red)' : score > 40 ? 'var(--amber)' : 'var(--green)';
  const bg    = score > 70 ? 'var(--red-dim)' : score > 40 ? 'var(--amber-dim)' : 'var(--green-dim)';
  const circumference = 2 * Math.PI * 36;
  const strokeDash = (Math.min(score, 100) / 100) * circumference;

  return (
    <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', padding: '16px 0 8px' }}>
      <div style={{ position: 'relative', width: 96, height: 96 }}>
        <svg width="96" height="96" viewBox="0 0 96 96">
          <circle cx="48" cy="48" r="36" fill="none" stroke="var(--bg-card)" strokeWidth="8"/>
          <circle
            cx="48" cy="48" r="36" fill="none"
            stroke={color} strokeWidth="8"
            strokeDasharray={`${strokeDash} ${circumference}`}
            strokeLinecap="round"
            transform="rotate(-90 48 48)"
            style={{ transition: 'stroke-dasharray 1s ease', filter: `drop-shadow(0 0 6px ${color}60)` }}
          />
        </svg>
        <div style={{ position: 'absolute', inset: 0, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center' }}>
          <span style={{ fontSize: 22, fontFamily: 'var(--font-mono)', fontWeight: 700, color, lineHeight: 1 }}>{score}</span>
          <span style={{ fontSize: 9, color: 'var(--txt-muted)', letterSpacing: '0.08em', marginTop: 2 }}>RISK</span>
        </div>
      </div>
      <div style={{
        marginTop: 8, padding: '4px 14px', borderRadius: 99,
        background: bg, color, fontSize: 11,
        fontFamily: 'var(--font-mono)', fontWeight: 600,
        border: `1px solid ${color}40`, letterSpacing: '0.04em',
      }}>
        {score > 70 ? 'HIGH RISK' : score > 40 ? 'SUSPICIOUS' : 'CLEAN'}
      </div>
    </div>
  );
}

function AuthRow({ label, status }) {
  const ok   = status === 'pass';
  const none = status === 'none' || !status;
  return (
    <div style={{
      display: 'flex', alignItems: 'center', justifyContent: 'space-between',
      padding: '6px 10px', borderRadius: 6, background: 'var(--bg-base)', marginBottom: 4,
    }}>
      <span style={{ fontSize: 11, fontFamily: 'var(--font-mono)', color: 'var(--txt-secondary)', letterSpacing: '0.04em' }}>{label}</span>
      <span style={{
        fontSize: 10, padding: '2px 8px', borderRadius: 99,
        fontFamily: 'var(--font-mono)', fontWeight: 600,
        background: ok ? 'var(--green-dim)' : none ? 'var(--bg-card)' : 'var(--red-dim)',
        color: ok ? 'var(--green)' : none ? 'var(--txt-muted)' : 'var(--red)',
        border: `1px solid ${ok ? 'var(--green)' : none ? 'var(--border)' : 'var(--red)'}30`,
        letterSpacing: '0.06em',
      }}>
        {(status || 'N/A').toUpperCase()}
      </span>
    </div>
  );
}

function MetaRow({ label, value, highlight }) {
  return (
    <div style={{
      display: 'flex', justifyContent: 'space-between',
      padding: '5px 10px', background: 'var(--bg-base)', borderRadius: 5, alignItems: 'center',
    }}>
      <span style={{ fontSize: 11, color: 'var(--txt-muted)' }}>{label}</span>
      <span style={{ fontSize: 11, fontFamily: 'var(--font-mono)', fontWeight: 500, color: highlight ? 'var(--red)' : 'var(--txt-primary)' }}>
        {value}
      </span>
    </div>
  );
}

function Section({ title, icon: Icon, children }) {
  return (
    <div style={{ background: 'var(--bg-card)', border: '1px solid var(--border)', borderRadius: 'var(--radius-md)', overflow: 'hidden' }}>
      <div style={{
        padding: '9px 12px', borderBottom: '1px solid var(--border)',
        display: 'flex', alignItems: 'center', gap: 7, background: 'var(--bg-elevated)',
      }}>
        <Icon size={12} color="var(--teal)" />
        <span style={{ fontSize: 11, fontFamily: 'var(--font-mono)', color: 'var(--txt-secondary)', letterSpacing: '0.06em', fontWeight: 600 }}>
          {title.toUpperCase()}
        </span>
      </div>
      <div style={{ padding: 10 }}>{children}</div>
    </div>
  );
}

export default function AnalysisPanel({ mail }) {
  // Map real backend scan data to UI-friendly values
  const scan     = mail.scan     || {};
  const textScan = scan.text     || {};
  const links    = scan.links    || [];

  // Convert scan score (0–10 range) to 0–100 for the gauge
  const riskScore = Math.min((scan.score || 0) * 15, 100);

  const verdict  = scan.verdict  || 'safe';
  const matches  = textScan.matches || [];

  // Build summary from real data
  const summary = verdict === 'blocked'
    ? `This email was blocked. Threats detected: ${matches.join(', ') || 'suspicious content'}. Do not interact with this email.`
    : matches.length > 0
    ? `This email contains potentially suspicious keywords: ${matches.join(', ')}. Exercise caution.`
    : 'No threats detected. This email appears safe based on content, link, and attachment analysis.';

  // Extract sender domain
  const senderDomain = (mail.sender || mail.from || '').split('@')[1]?.replace('>', '').trim() || 'unknown';

  const ShieldIcon = riskScore > 70 ? ShieldX : riskScore > 40 ? ShieldAlert : ShieldCheck;

  return (
    <div style={{
      flex: 1, overflowY: 'auto', padding: '0 14px 14px',
      display: 'flex', flexDirection: 'column', gap: 12,
      animation: 'fadeIn 0.2s ease',
    }}>
      {/* Risk Score */}
      <Section title="Risk Score" icon={Activity}>
        <ScoreGauge score={riskScore} />
      </Section>

      {/* Summary */}
      <Section title="AI Analysis" icon={ShieldIcon}>
        <p style={{
          fontSize: 12, lineHeight: 1.65, color: 'var(--txt-secondary)',
          padding: '10px 12px', background: 'var(--bg-base)', borderRadius: 6,
          borderLeft: `3px solid ${riskScore > 70 ? 'var(--red)' : riskScore > 40 ? 'var(--amber)' : 'var(--green)'}`,
        }}>
          {summary}
        </p>
      </Section>

      {/* Keyword matches */}
      <Section title={`Suspicious Keywords (${matches.length})`} icon={AlertTriangle}>
        {matches.length === 0 ? (
          <div style={{ fontSize: 12, color: 'var(--txt-muted)', textAlign: 'center', padding: '10px 0' }}>
            No suspicious keywords found
          </div>
        ) : (
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6, padding: '4px 0' }}>
            {matches.map((word, i) => (
              <span key={i} style={{
                fontSize: 10, padding: '3px 8px', borderRadius: 99,
                background: 'var(--red-dim)', color: 'var(--red)',
                border: '1px solid var(--red)30', fontFamily: 'var(--font-mono)', fontWeight: 600,
              }}>
                {word}
              </span>
            ))}
          </div>
        )}
      </Section>

      {/* Sender info */}
      <Section title="Sender Intelligence" icon={Globe}>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 4 }}>
          <MetaRow label="Sender"        value={mail.fromName || mail.sender || 'Unknown'} />
          <MetaRow label="Sender Domain" value={senderDomain} />
          <MetaRow label="Date"          value={mail.date ? new Date(mail.date).toLocaleDateString() : 'Unknown'} />
          <MetaRow label="Attachments"   value={mail.attachments?.length || 0} />
        </div>
      </Section>

      {/* Links */}
      <Section title={`Extracted Links (${links.length})`} icon={AlertTriangle}>
        {links.length === 0 ? (
          <div style={{ fontSize: 12, color: 'var(--txt-muted)', textAlign: 'center', padding: '10px 0' }}>No links found</div>
        ) : (
          links.slice(0, 10).map((link, i) => (
            <div key={i} style={{
              display: 'flex', alignItems: 'flex-start', gap: 8,
              padding: '7px 10px', borderRadius: 6, background: 'var(--bg-base)', marginBottom: 4,
              border: `1px solid ${link.status === 'submitted' ? 'var(--amber)20' : 'var(--border)'}`,
            }}>
              {link.status === 'no_api_key'
                ? <CheckCircle size={13} color="var(--txt-muted)" style={{ flexShrink: 0, marginTop: 1 }} />
                : <XCircle size={13} color="var(--amber)" style={{ flexShrink: 0, marginTop: 1 }} />
              }
              <div style={{ minWidth: 0 }}>
                <div style={{ fontSize: 10, color: 'var(--txt-muted)', fontFamily: 'var(--font-mono)', marginBottom: 2 }}>
                  {link.status?.toUpperCase()}
                </div>
                <div style={{ fontSize: 10, color: 'var(--txt-muted)', wordBreak: 'break-all', lineHeight: 1.5, fontFamily: 'var(--font-mono)' }}>
                  {link.url}
                </div>
              </div>
            </div>
          ))
        )}
      </Section>

      <style>{`@keyframes fadeIn { from{opacity:0;transform:translateY(6px)} to{opacity:1;transform:translateY(0)} }`}</style>
    </div>
  );
}